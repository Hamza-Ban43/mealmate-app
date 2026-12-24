import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { FooterComponent } from '../footer/footer.component';
import { ModalHostComponent } from '../modal-host/modal-host.component';
import { NavbarComponent } from '../navbar/navbar.component';

@Component({
  selector: 'mm-app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, NavbarComponent, FooterComponent, ModalHostComponent],
  templateUrl: './app-shell.component.html',
})
export class AppShellComponent { readonly auth = inject(AuthService); }
