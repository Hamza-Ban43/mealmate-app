import { MatSnackBar } from '@angular/material/snack-bar';
import { Component, HostListener, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  private snack = inject(MatSnackBar);
  @HostListener('window:mm-error', ['$event'])
  onError(e: Event) { this.snack.open((e as CustomEvent<string>).detail, 'OK', { duration: 5000 }); }
  protected readonly title = signal('mealmate');
}
