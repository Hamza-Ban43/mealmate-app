import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Recipe } from '../../../core/models/mealmate.models';

import { DecimalPipe } from '@angular/common';
import { DurationPipe } from '../../ui';

@Component({
  selector: 'mm-recipe-card',
  standalone: true,
  imports: [DurationPipe, DecimalPipe],
  templateUrl: './recipe-card.component.html',
  styleUrl: './recipe-card.component.scss',
})
export class RecipeCardComponent {
  @Input({ required: true }) recipe!: Recipe;
  @Input() variant: 'featured' | 'compact' = 'featured';
  @Input() showDifficulty = false;
  @Output() readonly cardClicked = new EventEmitter<Recipe>();
}
