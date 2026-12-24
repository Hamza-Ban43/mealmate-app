import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mm-shopping-checkbox',
  standalone: true,
  templateUrl: './shopping-checkbox.component.html',
  styleUrl: './shopping-checkbox.component.scss',
})
export class ShoppingCheckboxComponent {
  @Input() checked = false;
  @Input() label = '';
  @Output() readonly toggled = new EventEmitter<void>();
}
