import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { PeopleService, Person } from '../../core/services/people.service';
import { RecipeService, authorIdOf } from '../../core/services/recipe.service';
import { AuthorFollowButtonComponent } from '../../shared/components/author-follow-button/author-follow-button.component';
import { RecipeCardComponent } from '../../shared/components/recipe-card/recipe-card.component';

@Component({
  imports: [AuthorFollowButtonComponent, RecipeCardComponent],
  templateUrl: './user-page.component.html',
  styleUrl: './user-page.component.scss',
})
export class UserPageComponent {
  readonly auth = inject(AuthService);
  readonly recipes = inject(RecipeService);
  private people = inject(PeopleService);
  private router = inject(Router);
  private params = toSignal(inject(ActivatedRoute).paramMap);
  readonly person = signal<Person | null>(null);
  readonly followers = signal(0);
  readonly list = computed(() => this.recipes.recipes().filter((r) => authorIdOf(r) === this.person()?.id));

  constructor() {
    effect(() => {
      const id = this.params()?.get('id');
      this.recipes.followingIds();
      if (!id) return;
      void this.people.get(id).then((p) => this.person.set(p)).catch(() => this.person.set(null));
      
      if (this.auth.isDemo()) { this.followers.set(this.recipes.isFollowing(id) ? 1 : 0); }
      else setTimeout(() => void this.people.followerIds(id).then((f) => this.followers.set(f.length)), 500);
    });
  }

  open(id: string) { void this.router.navigate(['/recipes', id]); }
}
