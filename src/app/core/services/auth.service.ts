import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { cleanAvatar } from './people.service';

import { Injectable, inject, signal } from '@angular/core';
import {
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  deleteUser,
  reauthenticateWithCredential,
  EmailAuthProvider,
  onAuthStateChanged,
  User,
} from '@angular/fire/auth';

import {
  Firestore,
  doc,
  collection,
  collectionGroup,
  deleteDoc,
  getDoc,
  getDocs,
  setDoc,
} from '@angular/fire/firestore';

import { DEFAULT_USER, DEMO_USER } from '../data/seed-data';
import { UserProfile } from '../models/mealmate.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth = inject(Auth);
  private firestore = inject(Firestore);

  readonly isDemo = signal(false);
  readonly user = signal<UserProfile>(DEFAULT_USER);
  readonly isLoggedIn = signal<boolean>(false);
  readonly isGuest = signal<boolean>(
    typeof sessionStorage !== 'undefined' && sessionStorage.getItem('mm-guest') === 'yes',
  );
  
  readonly uid = signal<string | null>(null);

  
  private isRegistering = false;

  private router = inject(Router);
  private snack = inject(MatSnackBar);

  requireLogin(): boolean {
    if (this.uid() || this.isDemo()) return true;
    this.snack.open('Create an account or log in to do that.', 'OK', { duration: 4000 });
    void this.router.navigateByUrl('/login');
    return false;
  }

  constructor() {
    onAuthStateChanged(this.auth, async (firebaseUser) => {
      if (this.isRegistering || this.isDemo()) {
        return;
      }

      if (!firebaseUser) {
        this.isLoggedIn.set(false);
        this.uid.set(null);
        this.user.set(DEFAULT_USER);
        return;
      }

      this.uid.set(firebaseUser.uid);
      this.isLoggedIn.set(true);
      this.setGuest(false);

      try {
        await this.loadUserProfile(firebaseUser);
      } catch (error) {
        console.error('Could not load the user profile:', error);
      }
    });
  }

  async register(
    fullName: string,
    email: string,
    password: string
  ): Promise<void> {
    this.isDemo.set(false);
    const name = fullName.trim();
    this.isRegistering = true;

    try {
      const credential = await createUserWithEmailAndPassword(
        this.auth,
        email.trim(),
        password
      );

      await updateProfile(credential.user, { displayName: name });

      const profile = this.buildNewProfile(name, credential.user.email ?? '');
      await setDoc(doc(this.firestore, 'users', credential.user.uid), profile);

      this.user.set(profile);
      this.uid.set(credential.user.uid);
      this.isLoggedIn.set(true);
      this.setGuest(false);
      await this.publishProfile(credential.user.uid, profile);
    } finally {
      this.isRegistering = false;
    }
  }

  async login(email: string, password: string): Promise<void> {
    this.isDemo.set(false);
    const credential = await signInWithEmailAndPassword(
      this.auth,
      email.trim(),
      password
    );

    await this.loadUserProfile(credential.user);

    this.uid.set(credential.user.uid);
    this.isLoggedIn.set(true);
    this.setGuest(false);
  }

  
  private buildNewProfile(name: string, email: string): UserProfile {
    
    const cleanHandle = name.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

    return {
      name,
      handle: '@' + (cleanHandle || 'cook'),
      role: 'Home cook',
      bio: '',
      avatar: DEFAULT_USER.avatar,
      followersCount: 0,
      email,
    };
  }

  private async loadUserProfile(firebaseUser: User): Promise<void> {
    const userDoc = doc(this.firestore, 'users', firebaseUser.uid);
    const snapshot = await getDoc(userDoc);

    if (snapshot.exists()) {
      const saved = snapshot.data() as UserProfile;
      saved.avatar = cleanAvatar(saved.avatar);
      this.user.set(saved);
      await this.publishProfile(firebaseUser.uid, saved);
      return;
    }

    
    const email = firebaseUser.email ?? '';
    const name = firebaseUser.displayName || email.split('@')[0];
    const profile = this.buildNewProfile(name, email);

    await setDoc(userDoc, profile);
    this.user.set(profile);
    await this.publishProfile(firebaseUser.uid, profile);
  }

  
  async saveProfile(changes: Partial<UserProfile>): Promise<void> {
    const uid = this.uid();
    const updated = { ...this.user(), ...changes };

    if (uid) {
      await setDoc(doc(this.firestore, 'users', uid), updated);
      await this.publishProfile(uid, updated);
    }

    this.user.set(updated);
  }

  
  async hasSession(): Promise<boolean> {
    if (this.isDemo() || this.isGuest()) return true;
    await this.auth.authStateReady();
    return !!this.auth.currentUser || this.isGuest();
  }

  
  async deleteAccount(password: string): Promise<void> {
    const current = this.auth.currentUser;
    if (!current?.email) return;

    
    await reauthenticateWithCredential(
      current,
      EmailAuthProvider.credential(current.email, password),
    );

    const uid = current.uid;
    const db = this.firestore;

    for (const name of ['recipes', 'comments', 'ratings']) {
      const source = name === 'recipes' ? collection(db, name) : collectionGroup(db, name);
      const field = name === 'recipes' ? 'authorId' : 'userId';
      const snapshot = await getDocs(source);
      for (const item of snapshot.docs.filter((d) => d.data()[field] === uid)) {
        await deleteDoc(item.ref);
      }
    }

    const following = await getDocs(collection(db, 'users', uid, 'following'));
    for (const item of following.docs) {
      await deleteDoc(doc(db, 'authors', item.id, 'followers', uid));
    }

    for (const name of ['saved', 'liked', 'following', 'data', 'notifications']) {
      const snapshot = await getDocs(collection(db, 'users', uid, name));
      for (const item of snapshot.docs) {
        await deleteDoc(item.ref);
      }
    }

    await deleteDoc(doc(db, 'profiles', uid));
    await deleteDoc(doc(db, 'users', uid));
    await deleteUser(current);

    this.uid.set(null);
    this.isLoggedIn.set(false);
    this.user.set(DEFAULT_USER);
  }

  
  private async publishProfile(uid: string, profile: UserProfile): Promise<void> {
    const { name, handle, role, bio, avatar } = profile;
    try {
      await setDoc(doc(this.firestore, 'profiles', uid), { name, handle, role, bio, avatar });
    } catch (error) {
      console.error('Could not publish the profile:', error);
    }
  }

  private setGuest(value: boolean): void {
    this.isGuest.set(value);
    if (typeof sessionStorage === 'undefined') return;

    if (value) {
      sessionStorage.setItem('mm-guest', 'yes');
    } else {
      sessionStorage.removeItem('mm-guest');
    }
  }

  async startDemo(): Promise<void> {
    
    await this.auth.authStateReady();
    if (this.auth.currentUser) await signOut(this.auth);
    this.uid.set(null);
    this.isLoggedIn.set(false);
    this.setGuest(false);
    this.isDemo.set(true);
    this.user.set({ ...DEMO_USER });
  }

  continueAsGuest(): void {
    this.isDemo.set(false);
    
    if (this.auth.currentUser) {
      void signOut(this.auth);
    }

    this.uid.set(null);
    this.user.set(DEFAULT_USER);
    this.isLoggedIn.set(false);
    this.setGuest(true);
  }

  async logout(): Promise<void> {
    if (!this.isDemo()) await signOut(this.auth);
    this.isDemo.set(false);

    this.uid.set(null);
    this.isLoggedIn.set(false);
    this.setGuest(false);
    this.user.set(DEFAULT_USER);
  }
}
