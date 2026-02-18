import { Component } from '@angular/core';
import { Card } from "../../components/card/card";

@Component({
  selector: 'app-login',
  imports: [Card],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
OnLogin($event: any) {
throw new Error('Method not implemented.');
}

}
