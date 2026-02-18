import { Component, signal } from '@angular/core';
import { Card } from "../../components/card/card";
import { Router } from '@angular/router';
import { AuthSubmitEvent } from '../../interfaces/register-login.interface';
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
  authError = signal<string>('')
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
          this.authError.set('Errore nella registrazione')
        },
      });
  }

  onModeChange(mode: 'login' | 'register') {
    if (mode === 'login') this.router.navigate(['/login']);
  }
}
