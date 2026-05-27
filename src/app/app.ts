import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { AuthService } from './services/auth.service';
import { NavbarComponent } from './components/navbar/navbar';
import { ThemeService } from './services/theme.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private auth = inject(AuthService);
  // Injected here so the theme class is applied to <body> before any component renders
  private _theme = inject(ThemeService);
  isAuthenticated = toSignal(this.auth.isAuthenticated$, { initialValue: false });

  ngOnInit() {
    this.auth.init().subscribe();
  }
}
