import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mm-recipe-like-button',
  standalone: true,
  templateUrl: './recipe-like-button.component.html',
  styleUrl: './recipe-like-button.component.scss',
})
export class RecipeLikeButtonComponent {
  @Input() liked = false;
  @Output() readonly toggled = new EventEmitter<void>();
}
