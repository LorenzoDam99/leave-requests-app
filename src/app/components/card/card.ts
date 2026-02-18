import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, computed, OnChanges, SimpleChanges, input } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule  } from 'primeng/button';
import { AuthSubmitEvent } from '../../interfaces/register-login.interface';
import { MessageModule } from 'primeng/message';



export type Mode = 'login' | 'register';

function passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  if (!password || !confirm) return null;
  return password === confirm ? null : { passwordMismatch: true };
}

function defaultAvatarUrl(seed: string) {
  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
}


@Component({
  selector: 'app-card',
  imports: [CardModule, InputTextModule, PasswordModule, ReactiveFormsModule, CommonModule, ButtonModule, MessageModule ],
  templateUrl: './card.html',
  styleUrl: './card.css',
})

export class Card implements OnChanges {
  @Input({ required: true }) mode: Mode = 'login';

    errorMessage = input<string>();
  

  @Output() submitAuth = new EventEmitter<AuthSubmitEvent>();

  @Output() modeChange = new EventEmitter<Mode>();

  private fb = new FormBuilder();
  
  form = this.fb.group(
    {
      firstName: this.fb.control<string>('', { nonNullable: true }),
      lastName: this.fb.control<string>('', { nonNullable: true }),
      username: this.fb.control<string>('', {
        nonNullable: true,
        validators: [Validators.required, Validators.email],
      }),
      password: this.fb.control<string>('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/)],
      }),
      confirmPassword: this.fb.control<string>('', { nonNullable: true }),
    },
    { validators: [passwordMatchValidator] }
  );

  title = computed(() => (this.mode === 'register' ? 'Register' : 'Login'));

  primaryLabel = computed(() => (this.mode === 'register' ? 'Registrati' : 'Accedi'));
  secondaryLabel = computed(() => (this.mode === 'register' ? 'Vai a login' : 'Registrati'));

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['mode']) return;
    this.applyModeValidators();
  }

  private applyModeValidators() {
  const firstName = this.form.controls.firstName;
  const lastName = this.form.controls.lastName;
  const username = this.form.controls.username;
  const password = this.form.controls.password;
  const confirmPassword = this.form.controls.confirmPassword;

  if (this.mode === 'register') {
    firstName.setValidators([Validators.required]);
    lastName.setValidators([Validators.required]);

    username.setValidators([Validators.required, Validators.email]);
    password.setValidators([
      Validators.required,
      Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/)
    ]);

    confirmPassword.setValidators([Validators.required]);
  } else {
    firstName.clearValidators();
    lastName.clearValidators();

    username.setValidators([Validators.required]);   // login
    password.setValidators([Validators.required]);   // login

    confirmPassword.clearValidators();

    firstName.setValue('');
    lastName.setValue('');
    confirmPassword.setValue('');
  }

  firstName.updateValueAndValidity({ emitEvent: false });
  lastName.updateValueAndValidity({ emitEvent: false });
  username.updateValueAndValidity({ emitEvent: false });
  password.updateValueAndValidity({ emitEvent: false });
  confirmPassword.updateValueAndValidity({ emitEvent: false });
  this.form.updateValueAndValidity({ emitEvent: false });
}


  hasError(controlName: keyof Card['form']['controls'], error: string) {
    const c = this.form.controls[controlName];
    return c.touched && c.hasError(error);
  }

  onSubmit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const v = this.form.getRawValue();

    if (this.mode === 'login') {
      this.submitAuth.emit({ kind: 'login', payload: { username: v.username, password: v.password } });
      return;
    }

    this.submitAuth.emit({
      kind: 'register',
      payload: {
        firstName: v.firstName,
      lastName: v.lastName,
      username: v.username,
      password: v.password,
      picture: defaultAvatarUrl(v.username), 
      },  
    });
  }

  onSecondaryClick() {
    this.modeChange.emit(this.mode === 'register' ? 'login' : 'register');
  }
}