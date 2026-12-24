
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'mm-auth-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './auth-page.component.html',
  styleUrl: './auth-page.component.scss',
})
export class AuthPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);

  readonly isRegister = signal(false);
  readonly errorMessage = signal('');
  readonly isSubmitting = signal(false);
  readonly showPassword = signal(false);

  readonly form = this.fb.nonNullable.group({
    fullName: ['', this.route.snapshot.data['mode'] === 'register' ? [Validators.required] : []],
    email: ['', [Validators.required, Validators.email]],
    password: [
      '',
      this.route.snapshot.data['mode'] === 'register'
        ? [
            Validators.required,
            Validators.minLength(6),
            Validators.pattern(/[A-Z]/),
            Validators.pattern(/[0-9]/),
          ]
        : [Validators.required, Validators.minLength(6)],
    ],
  });

  ngOnInit(): void {
    const mode = this.route.snapshot.data['mode'];
    this.isRegister.set(mode === 'register');
  }

  async onSubmit(): Promise<void> {
    if (this.isSubmitting()) return;
    this.errorMessage.set('');

    const { fullName, email, password } = this.form.getRawValue();

    const emailControl = this.form.controls.email;
    const passwordControl = this.form.controls.password;

    if (this.isRegister()) {
      if (
        !fullName.trim() ||
        emailControl.invalid ||
        passwordControl.invalid
      ) {
        this.form.markAllAsTouched();
        this.errorMessage.set('Please enter valid information.');
        return;
      }
    } else {
      if (emailControl.invalid || passwordControl.invalid) {
        emailControl.markAsTouched();
        passwordControl.markAsTouched();
        this.errorMessage.set('Please enter a valid email address and password.');
        return;
      }
    }

    this.isSubmitting.set(true);

    try {
      if (this.isRegister()) {
        await this.auth.register(fullName, email, password);
      } else {
        await this.auth.login(email, password);
      }

      await this.router.navigateByUrl('/');
    } catch (error: any) {
      console.error('Authentication Error:', error);

      if (error.code === 'auth/email-already-in-use') {
        this.errorMessage.set('This email is already registered.');
      } else if (
        error.code === 'auth/invalid-credential' ||
        error.code === 'auth/wrong-password' ||
        error.code === 'auth/user-not-found'
      ) {
        this.errorMessage.set('Invalid email or password.');
      } else if (error.code === 'auth/weak-password') {
        this.errorMessage.set('Password should be at least 6 characters.');
      } else if (error.code === 'auth/invalid-email') {
        this.errorMessage.set('Please enter a valid email address.');
      } else if (error.code === 'auth/network-request-failed') {
        this.errorMessage.set('Network error. Check your internet connection.');
      } else if (error.code === 'auth/too-many-requests') {
        this.errorMessage.set('Too many attempts. Please wait and try again.');
      } else if (error.code === 'permission-denied') {
        this.errorMessage.set('You do not have permission to access your profile.');
      } else {
        this.errorMessage.set(
          error.message || 'Something went wrong. Please try again.'
        );
      }
    } finally {
      this.isSubmitting.set(false);
    }
  }

  passwordHasMinLength(): boolean {
    return this.form.controls.password.value.length >= 6;
  }

  passwordHasUppercase(): boolean {
    return /[A-Z]/.test(this.form.controls.password.value);
  }

  passwordHasNumber(): boolean {
    return /[0-9]/.test(this.form.controls.password.value);
  }

  togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  exploreAsGuest(): void {
    this.auth.continueAsGuest();
    void this.router.navigateByUrl('/');
  }
}
