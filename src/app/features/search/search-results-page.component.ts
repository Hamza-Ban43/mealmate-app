import { MatSelectModule } from '@angular/material/select';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  CUISINES,
  DifficultyLevel,
  MealCategory,
  Recipe,
  SortOption,
  TimeFilterOption,
} from '../../core/models/mealmate.models';
import { RecipeService } from '../../core/services/recipe.service';
import { RecipeCardComponent } from '../../shared/components/recipe-card/recipe-card.component';

@Component({
  selector: 'mm-search-results-page',
  standalone: true,
  imports: [MatSelectModule, FormsModule, RecipeCardComponent],
  templateUrl: './search-results-page.component.html',
  styleUrl: './search-results-page.component.scss',
})
export class SearchResultsPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly recipeService = inject(RecipeService);

  queryInput = '';
  readonly query = signal('');
  readonly category = signal<MealCategory | 'All categories'>('All categories');
  readonly time = signal<TimeFilterOption>('Any time');
  readonly difficulty = signal<DifficultyLevel | 'Any difficulty'>('Any difficulty');
  readonly ingredient = signal<string>('Any ingredient');
  readonly sort = signal<SortOption>('Recommended');

  readonly cuisines = ['Any cuisine', ...CUISINES];
  readonly cuisine = signal('Any cuisine');
  readonly followingOnly = signal(false);

  readonly filteredRecipes = computed(() =>
    this.recipeService.filterRecipes({
      query: this.query(),
      category: this.category(),
      time: this.time(),
      difficulty: this.difficulty(),
      ingredient: this.ingredient(),
      sort: this.sort(),
      cuisine: this.cuisine(),
    }).filter((r) => !this.followingOnly() || r.authorFollowed),
  );

  readonly resultLabel = computed(() => {
    const count = this.filteredRecipes().length;
    const noun = count === 1 ? 'recipe' : 'recipes';
    return `${count} ${noun}`;
  });

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const q = params.get('q') ?? '';
      const cat = params.get('category') as MealCategory | null;
      this.queryInput = q;
      this.query.set(q);
      this.category.set(cat ?? 'All categories');
      const cuisine = params.get('cuisine');
      this.cuisine.set(cuisine && CUISINES.includes(cuisine) ? cuisine : 'Any cuisine');
    });
  }

  applySearch(): void {
    this.query.set(this.queryInput);
  }

  clearAll(): void {
    this.queryInput = '';
    this.cuisine.set('Any cuisine');
    this.followingOnly.set(false);
    this.query.set('');
    this.category.set('All categories');
    this.time.set('Any time');
    this.difficulty.set('Any difficulty');
    this.ingredient.set('Any ingredient');
    this.sort.set('Recommended');
    void this.router.navigate(['/recipes']);
  }

  onRecipeClick(recipe: Recipe): void {
    void this.router.navigate(['/recipes', recipe.id]);
  }
}
