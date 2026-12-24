import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MEAL_ROWS } from '../../core/data/seed-data';
import { MealType, PlannerDay, Recipe } from '../../core/models/mealmate.models';
import { ModalService } from '../../core/services/modal.service';
import { PlannerService } from '../../core/services/planner.service';

import { DatePipe } from '@angular/common';

@Component({
  selector: 'mm-meal-planner-page',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './meal-planner-page.component.html',
  styleUrl: './meal-planner-page.component.scss',
})
export class MealPlannerPageComponent {
  readonly planner = inject(PlannerService);
  private readonly modal = inject(ModalService);
  private readonly router = inject(Router);

  readonly mealRows = MEAL_ROWS;

  openSlotModal(dayKey: string, dayName: string, mealType: MealType): void {
    this.modal.open({
      type: 'plan-meal',
      dayKey,
      dayName,
      mealType,
    });
  }

  onFilledSlotClick(recipe: Recipe, day: PlannerDay, mealType: MealType): void {
    void this.router.navigate(['/recipes', recipe.id]);
  }
}
