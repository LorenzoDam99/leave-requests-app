import { Component, signal } from '@angular/core'; 
import { Card } from "../../components/card/card";
import { Router } from '@angular/router';
import { AuthSubmitEvent } from '../../interfaces/register-login.interface';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [Card],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
 constructor(private router: Router, protected authService: AuthService) {}
  authError = signal<string>('');

  onLogin(payload: AuthSubmitEvent) {
    
    if (payload.kind === 'login') {
      this.authService.login(payload.payload.username, payload.payload.password).subscribe({
        next: (user) => {
          this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          this.authError.set('Credenziali non valide')
        }
      });
    }
  }

  onModeChange(mode: 'login' | 'register') {
    if (mode === 'register') this.router.navigate(['/register']);
  }

}
