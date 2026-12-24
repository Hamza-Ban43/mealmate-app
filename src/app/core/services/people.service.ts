import { Injectable, inject } from '@angular/core';
import { Firestore, collection, doc, getDoc, getDocs } from '@angular/fire/firestore';

export interface Person { id: string; name: string; handle: string; bio: string; avatar: string; }
export const cleanAvatar = (a?: string) => (!a ? 'assets/images/avatar-default.svg' : a);
const SAMPLES: Person[] = ['Lena Park', 'Sam Rivera', 'Maya Chen'].map((name) => ({
  id: 'seed-' + name.toLowerCase().replace(' ', '-'), name, bio: name === 'Lena Park' ? 'Sample cook · Fresh vegetables and Mediterranean flavors' : name === 'Sam Rivera' ? 'Sample cook · Egyptian and international dishes' : 'Sample cook · Homemade desserts and easy dinners',
  handle: '@' + name.toLowerCase().replace(' ', ''), avatar: `assets/images/avatar-${name.split(' ')[0].toLowerCase()}.png`,
}));

@Injectable({ providedIn: 'root' })
export class PeopleService {
  private db = inject(Firestore);

  async get(id: string): Promise<Person> {
    const sample = SAMPLES.find((p) => p.id === id);
    if (sample) return sample;
    const data = (await getDoc(doc(this.db, 'profiles', id))).data() as Person | undefined;
    return { id, name: data?.name ?? 'MealMate cook', handle: data?.handle ?? '', bio: data?.bio ?? '', avatar: cleanAvatar(data?.avatar) };
  }

  async all(): Promise<Person[]> {
    try {
      const s = await getDocs(collection(this.db, 'profiles'));
      return [...s.docs.map((d) => ({ ...(d.data() as Person), id: d.id, avatar: cleanAvatar(d.data()['avatar']) })), ...SAMPLES];
    } catch { return [...SAMPLES]; }
  }

  samples(): Person[] { return [...SAMPLES]; }

  async followerIds(id: string): Promise<string[]> {
    try { return (await getDocs(collection(this.db, 'authors', id, 'followers'))).docs.map((d) => d.id); }
    catch { return []; }
  }
}
