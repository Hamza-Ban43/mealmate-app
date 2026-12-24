import { ConfirmService } from '../../shared/confirm';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ConnectionsComponent } from './connections.component';
import { Router, RouterLink } from '@angular/router';
import { Recipe } from '../../core/models/mealmate.models';
import { AuthService } from '../../core/services/auth.service';
import { ImageService } from '../../core/services/image.service';
import { ModalService } from '../../core/services/modal.service';
import { RecipeService } from '../../core/services/recipe.service';

@Component({
  selector: 'mm-profile-page',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, ConnectionsComponent, RouterLink],
  templateUrl: './profile-page.component.html',
  styleUrl: './profile-page.component.scss',
})
export class ProfilePageComponent {
  readonly auth = inject(AuthService);
  readonly recipeService = inject(RecipeService);
  private readonly modal = inject(ModalService);
  private readonly router = inject(Router);
  private readonly images = inject(ImageService);

  private readonly confirm = inject(ConfirmService);
  readonly isEditing = signal(false);
  readonly isSaving = signal(false);
  readonly editError = signal('');
  readonly edit = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/\S/)] }),
    role: new FormControl('', { nonNullable: true }),
    bio: new FormControl('', { nonNullable: true }),
  });
  private draftAvatar = '';
  deletePassword = '';

  async deleteAccount(): Promise<void> {
    if (!(await this.confirm.ask('Delete your account and all your data? This cannot be undone.'))) return;

    this.isSaving.set(true);
    this.editError.set('');
    try {
      await this.auth.deleteAccount(this.deletePassword);
      await this.router.navigateByUrl('/register');
    } catch (error: any) {
      console.error(error);
      this.editError.set(
        error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password'
          ? 'Wrong password.'
          : 'Could not delete the account. Please try again.',
      );
    } finally {
      this.isSaving.set(false);
      this.deletePassword = '';
    }
  }

  startEdit(): void {
    const user = this.auth.user();
                this.draftAvatar = user.avatar;
    this.edit.patchValue(user);
    this.editError.set('');
    this.isEditing.set(true);
  }

  async onAvatarSelected(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      
      this.draftAvatar = await this.images.resize(file, 160);
    } catch {
      this.editError.set('This file is not a supported image.');
    }
  }

  async saveProfile(): Promise<void> {
    this.isSaving.set(true);
    this.editError.set('');
    try {
      const avatar = await this.images.saveImage(
        this.draftAvatar,
        `avatars/${this.auth.uid()}/avatar-${Date.now()}.jpg`,
      );
      await this.auth.saveProfile({
        name: this.edit.getRawValue().name.trim(),
        role: this.edit.getRawValue().role.trim(),
        bio: this.edit.getRawValue().bio.trim(),
        avatar,
      });
      this.isEditing.set(false);
    } catch (error) {
      console.error(error);
      this.editError.set('Could not save your profile. Please try again.');
    } finally {
      this.isSaving.set(false);
    }
  }

  async deleteRecipe(recipe: Recipe): Promise<void> {
    if (await this.confirm.ask(`Delete "${recipe.title}"?`)) {
      try { await this.recipeService.deleteRecipe(recipe.id); }
      catch { this.recipeService.editStatusMessage.set('Could not delete the recipe. Please try again.'); }
    }
  }

  previewRecipe(recipe: Recipe): void {
    this.modal.open({
      type: 'recipe-preview',
      recipeId: recipe.id,
      fromProfile: true,
    });
  }

  async logout(): Promise<void> {
    await this.auth.logout();
    await this.router.navigateByUrl('/login');
  }
}
