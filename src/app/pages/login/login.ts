import { Component } from '@angular/core'; 
import { Card } from "../../components/card/card";
import { Router } from '@angular/router';
import { AuthSubmitEvent, LoginPayload } from '../../interfaces/register-login.interface';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [Card],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
 constructor(private router: Router, protected authService: AuthService) {}

  onLogin(payload: AuthSubmitEvent) {
    if (payload.kind === 'login') {
      // chiama API login...
      this.authService.login(payload.payload.username, payload.payload.password).subscribe({
        next: (user) => {
          this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          console.error('Login error:', err);
        }
      });
    }
  }

  onModeChange(mode: 'login' | 'register') {
    if (mode === 'register') this.router.navigate(['/register']);
  }

}
