import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mm-author-follow-button',
  standalone: true,
  templateUrl: './author-follow-button.component.html',
  styleUrl: './author-follow-button.component.scss',
})
export class AuthorFollowButtonComponent {
  @Input() following = false;
  @Output() readonly toggled = new EventEmitter<void>();
}
