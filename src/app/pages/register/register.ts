import { Component } from '@angular/core';
import { Card } from "../../components/card/card";
import { Router } from '@angular/router';
import { AuthSubmitEvent, RegisterPayload } from '../../interfaces/register-login.interface';
@Component({
  selector: 'app-register',
  imports: [Card],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
 constructor(private router: Router) {}

  onRegister(payload: AuthSubmitEvent) {
    // chiama API register...
  }

  onModeChange(mode: 'login' | 'register') {
    if (mode === 'login') this.router.navigate(['/login']);
  }
}
