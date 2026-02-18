import { Component } from '@angular/core'; 
import { Card } from "../../components/card/card";
import { Router } from '@angular/router';
import { AuthSubmitEvent, LoginPayload } from '../../interfaces/register-login.interface';
@Component({
  selector: 'app-login',
  imports: [Card],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
 constructor(private router: Router) {}

  onLogin(payload: AuthSubmitEvent) {
    if (payload.kind === 'login') {
      // chiama API login...
    }
  }

  onModeChange(mode: 'login' | 'register') {
    if (mode === 'register') this.router.navigate(['/register']);
  }

}
