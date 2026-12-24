import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CATEGORY_TILES, COMMUNITY_POSTS } from '../../core/data/seed-data';
import { MealCategory, Recipe } from '../../core/models/mealmate.models';
import { ModalService } from '../../core/services/modal.service';
import { RecipeService } from '../../core/services/recipe.service';
import { RecipeCardComponent } from '../../shared/components/recipe-card/recipe-card.component';

@Component({
  selector: 'mm-home-page',
  standalone: true,
  imports: [FormsModule, RouterLink, RecipeCardComponent],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.scss',
})
export class HomePageComponent {
  readonly recipeService = inject(RecipeService);
  private readonly modal = inject(ModalService);
  private readonly router = inject(Router);

  readonly categories = CATEGORY_TILES;
  readonly communityPosts = COMMUNITY_POSTS;
  searchQuery = '';

  submitSearch(): void {
    const q = this.searchQuery.trim();
    void this.router.navigate(['/recipes'], {
      queryParams: q ? { q } : {},
    });
  }

  openCategory(category: MealCategory): void {
    void this.router.navigate(['/recipes'], {
      queryParams: { category },
    });
  }

  onRecipeClick(recipe: Recipe): void {
    void this.router.navigate(['/recipes', recipe.id]);
  }
}
