import { Component, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PeopleService, Person } from '../../core/services/people.service';

import { AuthService } from '../../core/services/auth.service';
import { RecipeService, authorIdOf } from '../../core/services/recipe.service';
import { AuthorFollowButtonComponent } from '../../shared/components/author-follow-button/author-follow-button.component';



@Component({
  selector: 'mm-people-page',
  standalone: true,
  imports: [FormsModule, RouterLink, AuthorFollowButtonComponent],
  templateUrl: './people-page.component.html',
  styleUrl: './people-page.component.scss',
})
export class PeoplePageComponent {
  readonly recipeService = inject(RecipeService);
  readonly auth = inject(AuthService);
  private readonly people = inject(PeopleService);

  readonly query = signal('');
  readonly errorMessage = signal('');
  private readonly members = signal<Person[]>(this.people.samples());

  readonly results = computed(() => {
    const q = this.query().trim().toLowerCase();
    const myId = this.auth.uid();

    return this.members().filter(
      (p) => p.id !== myId && (!this.auth.isDemo() || p.id !== 'seed-maya-chen') && (p.name + ' ' + p.handle).toLowerCase().includes(q),
    );
  });

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      if (!this.auth.isDemo()) void this.loadPeople();
    }
  }

  recipesOf(personId: string) {
    return this.recipeService.recipes().filter((r) => authorIdOf(r) === personId);
  }

  private async loadPeople(): Promise<void> {
    try {
      this.members.set(await this.people.all());
    } catch (error) {
      console.error(error);
      this.errorMessage.set('Could not load people. Check that the new Firestore rules are published.');
    }
  }
}
