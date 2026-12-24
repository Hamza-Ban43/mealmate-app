import { Component, Injectable, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';

@Component({
  imports: [MatDialogModule, MatButtonModule],
  templateUrl: './confirm.html',
})
class ConfirmDialog { message = inject<string>(MAT_DIALOG_DATA); }

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  private dialog = inject(MatDialog);
  async ask(message: string): Promise<boolean> {
    return !!(await firstValueFrom(this.dialog.open(ConfirmDialog, { data: message }).afterClosed()));
  }
}
