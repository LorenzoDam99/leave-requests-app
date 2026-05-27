import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, AsyncPipe, ButtonModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class NavbarComponent {
  authSrv = inject(AuthService);
  themeService = inject(ThemeService);
  private router = inject(Router);

  currentUser$ = this.authSrv.currentUser$;

  logout() {
    this.authSrv.logout();
    this.router.navigate(['/login']);
  }
}
