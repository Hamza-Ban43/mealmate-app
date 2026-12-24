import { Injectable, signal } from '@angular/core';
import { MealType } from '../models/mealmate.models';

export type ActiveModal =
  | { type: 'recipe-preview'; recipeId: string; fromProfile?: boolean }
  | { type: 'plan-meal'; dayKey: string; dayName: string; mealType: MealType }
  | { type: 'write-comment'; recipeId: string; recipeTitle: string }
  | { type: 'rate-recipe'; recipeId: string; recipeTitle: string }
  | { type: 'add-custom-item' }
  | {
      type: 'filter-picker';
      filterKind: 'category' | 'time' | 'difficulty' | 'ingredient' | 'sort';
      currentValue: string;
      onSelect: (value: string) => void;
      onClear: () => void;
    }
  | null;

@Injectable({ providedIn: 'root' })
export class ModalService {
  readonly activeModal = signal<ActiveModal>(null);

  open(modal: ActiveModal): void {
    this.activeModal.set(modal);
  }

  close(): void {
    this.activeModal.set(null);
  }
}
