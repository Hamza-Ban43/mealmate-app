import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ModalService } from '../../core/services/modal.service';
import { PlannerService } from '../../core/services/planner.service';
import { ShoppingCheckboxComponent } from '../../shared/components/shopping-checkbox/shopping-checkbox.component';

import { DatePipe } from '@angular/common';

@Component({
  selector: 'mm-shopping-list-page',
  standalone: true,
  imports: [DatePipe, RouterLink, ShoppingCheckboxComponent],
  templateUrl: './shopping-list-page.component.html',
  styleUrl: './shopping-list-page.component.scss',
})
export class ShoppingListPageComponent {
  readonly planner = inject(PlannerService);
  readonly modal = inject(ModalService);
}
