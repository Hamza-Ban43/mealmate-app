import { Component, HostListener, computed, effect, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { AutofocusDirective } from '../../ui';
import { Router } from '@angular/router';
import { ModalService } from '../../../core/services/modal.service';
import { PlannerService } from '../../../core/services/planner.service';
import { RecipeService } from '../../../core/services/recipe.service';

@Component({
  selector: 'mm-modal-host',
  standalone: true,
  imports: [ReactiveFormsModule, AutofocusDirective],
  templateUrl: './modal-host.component.html',
  styleUrl: './modal-host.component.scss',
})
export class ModalHostComponent {
  readonly modal = inject(ModalService);
  readonly recipeService = inject(RecipeService);
  readonly planner = inject(PlannerService);
  private readonly router = inject(Router);

  readonly comment = new FormControl('', { nonNullable: true });
  readonly itemName = new FormControl('', { nonNullable: true });
  readonly itemQty = new FormControl('', { nonNullable: true });

  readonly previewRecipe = computed(() => {
    const m = this.modal.activeModal();
    if (m?.type !== 'recipe-preview') return undefined;
    return this.recipeService.getById(m.recipeId);
  });

  constructor() {
    effect(() => {
      const current = this.modal.activeModal();
      if (current?.type === 'write-comment') {
        this.comment.reset();
      } else if (current?.type === 'add-custom-item') {
        this.itemName.reset();
        this.itemQty.reset();
      }
    });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.modal.activeModal()) {
      this.close();
    }
  }

  close(): void {
    this.modal.close();
  }

  goTo(path: string): void {
    this.modal.close();
    void this.router.navigateByUrl(path);
  }

  selectMeal(dayKey: string, mealType: any, recipeId: string | null): void {
    this.planner.assignMeal(dayKey, mealType, recipeId);
    this.modal.close();
  }

  submitComment(recipeId: string): void {
    this.recipeService.addComment(recipeId, this.comment.value);
    this.modal.close();
  }

  submitRating(recipeId: string, stars: number): void {
    this.recipeService.rateRecipe(recipeId, stars);
    this.modal.close();
  }

  submitCustomItem(): void {
    this.planner.addCustomItem(this.itemName.value, this.itemQty.value);
    this.modal.close();
  }

  filterTitle(kind: 'category' | 'time' | 'difficulty' | 'ingredient' | 'sort'): string {
    switch (kind) {
      case 'category':
        return 'Category';
      case 'time':
        return 'Cooking time';
      case 'difficulty':
        return 'Difficulty';
      case 'ingredient':
        return 'Ingredients';
      case 'sort':
        return 'Sort recipes';
    }
  }

  filterOptions(kind: 'category' | 'time' | 'difficulty' | 'ingredient' | 'sort'): string[] {
    switch (kind) {
      case 'category':
        return ['Breakfast', 'Lunch', 'Dinner', 'Desserts', 'Healthy', 'Vegetarian'];
      case 'time':
        return ['30 minutes or less', 'Over 30 minutes'];
      case 'difficulty':
        return ['Easy', 'Medium'];
      case 'ingredient':
        return ['Avocado', 'Tomato', 'Eggs', 'Lemon'];
      case 'sort':
        return ['Recommended', 'Top rated', 'Quickest'];
    }
  }

  chooseFilter(
    current: Extract<NonNullable<ReturnType<ModalService['activeModal']>>, { type: 'filter-picker' }>,
    opt: string,
  ): void {
    current.onSelect(opt);
    this.modal.close();
  }

  clearFilter(
    current: Extract<NonNullable<ReturnType<ModalService['activeModal']>>, { type: 'filter-picker' }>,
  ): void {
    current.onClear();
    this.modal.close();
  }
}
