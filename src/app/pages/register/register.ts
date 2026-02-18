import { Component } from '@angular/core';
import { Card } from "../../components/card/card";

@Component({
  selector: 'app-register',
  imports: [Card],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
onRegister($event: any) {
throw new Error('Method not implemented.');
}

}
