import { Component } from '@angular/core';
import { Card } from "../../components/card/card";
import { Router } from '@angular/router';
import { AuthSubmitEvent, RegisterPayload } from '../../interfaces/register-login.interface';
import { AuthService } from '../../services/auth.service';
import { switchMap } from 'rxjs';
@Component({
  selector: 'app-register',
  imports: [Card],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
 constructor(private router: Router, private authService: AuthService) {}

  onRegister(event: AuthSubmitEvent) {
    if (event.kind !== 'register') return;

    const { username, password } = event.payload;

    this.authService
      .register(event.payload)
      .pipe(switchMap(() => this.authService.login(username, password)))
      .subscribe({
        next: _user => {
          this.router.navigate(['/dashboard']);
        },
        error: err => {
          console.error('Register/Login error:', err);
        },
      });
  }

  onModeChange(mode: 'login' | 'register') {
    if (mode === 'login') this.router.navigate(['/login']);
  }
}
