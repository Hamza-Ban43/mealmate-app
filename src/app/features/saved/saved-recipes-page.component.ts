import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Recipe } from '../../core/models/mealmate.models';
import { ModalService } from '../../core/services/modal.service';
import { RecipeService } from '../../core/services/recipe.service';
import { RecipeCardComponent } from '../../shared/components/recipe-card/recipe-card.component';

@Component({
  selector: 'mm-saved-recipes-page',
  standalone: true,
  imports: [RouterLink, RecipeCardComponent],
  templateUrl: './saved-recipes-page.component.html',
  styleUrl: './saved-recipes-page.component.scss',
})
export class SavedRecipesPageComponent {
  readonly recipeService = inject(RecipeService);
  private readonly modal = inject(ModalService);
  private readonly router = inject(Router);

  onRecipeClick(recipe: Recipe): void {
    void this.router.navigate(['/recipes', recipe.id]);
  }
}
