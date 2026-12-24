import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NotificationItem } from '../../core/models/mealmate.models';
import { ModalService } from '../../core/services/modal.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'mm-notifications-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './notifications-page.component.html',
  styleUrl: './notifications-page.component.scss',
})
export class NotificationsPageComponent {
  readonly notifications = inject(NotificationService);
  private readonly modal = inject(ModalService);
  private readonly router = inject(Router);

  openNotification(item: NotificationItem): void {
    this.notifications.markRead(item.id);
    if (item.previewRecipeId) {
      this.modal.open({ type: 'recipe-preview', recipeId: item.previewRecipeId });
      return;
    }
    void this.router.navigateByUrl(item.targetRoute);
  }
}
