import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { AuthService } from '../../core/services/auth.service';
import { ConfirmService } from '../../shared/confirm';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { ModalService } from '../../core/services/modal.service';
import { PlannerService } from '../../core/services/planner.service';
import { RecipeService } from '../../core/services/recipe.service';
import { AuthorFollowButtonComponent } from '../../shared/components/author-follow-button/author-follow-button.component';
import { RecipeLikeButtonComponent } from '../../shared/components/recipe-like-button/recipe-like-button.component';

import { DatePipe, DecimalPipe } from '@angular/common';
import { MealType } from '../../core/models/mealmate.models';

@Component({
  selector: 'mm-recipe-detail-page',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatSelectModule, DatePipe, DecimalPipe, RouterLink, AuthorFollowButtonComponent, RecipeLikeButtonComponent],
  templateUrl: './recipe-detail-page.component.html',
  styleUrl: './recipe-detail-page.component.scss',
})
export class RecipeDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  readonly recipeService = inject(RecipeService);
  readonly modal = inject(ModalService);
  readonly planner = inject(PlannerService);

  private readonly routeId = toSignal(
    this.route.paramMap.pipe(map((p) => p.get('id') || 'harvest-crunch-bowl')),
    { initialValue: 'harvest-crunch-bowl' },
  );

  readonly recipe = computed(() => this.recipeService.getById(this.routeId()));
  readonly plannerFeedback = signal('');

  readonly meals: MealType[] = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

  addToPlan(recipeId: string, dayKey: string, meal: string): void {
    this.planner.assignMeal(dayKey, meal as MealType, recipeId);
    const day = this.planner.days.find((d) => d.key === dayKey)?.fullName;
    this.plannerFeedback.set(`Added to ${day} ${meal.toLowerCase()} in Meal Planner.`);
  }

  readonly editingId = signal('');
  readonly draft = new FormControl('', { nonNullable: true });
  private readonly confirm = inject(ConfirmService);
  readonly auth = inject(AuthService);

  editComment(commentId: string, current: string): void {
    this.draft.setValue(current);
    this.editingId.set(commentId);
  }

  saveComment(recipeId: string, commentId: string): void {
    this.recipeService.updateComment(recipeId, commentId, this.draft.value);
    this.editingId.set('');
  }

  async deleteComment(recipeId: string, commentId: string): Promise<void> {
    if (await this.confirm.ask('Delete this comment?')) this.recipeService.deleteComment(recipeId, commentId);
  }

  scrollToReviews(): void {
    if (typeof document !== 'undefined') {
      document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' });
    }
  }
}
