import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { JsonPipe } from '@angular/common';
import { AuthService } from '../../services/auth';
import { User } from '../../models/user';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, JsonPipe],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
  registerForm: FormGroup;
  errorMessage: string = '';

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.registerForm = this.fb.group({
      name: ['', [Validators.required, Validators.pattern('[A-Za-z ]{3,}')]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmedPassword: ['', [Validators.required]],
      phone: ['', [Validators.required]],
      address: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(form: FormGroup) {
    const pass = form.get('password')?.value;
    const confirm = form.get('confirmedPassword')?.value;
    return pass === confirm ? null : { unMatchedPass: true };
  }

  get name() { return this.registerForm.get('name'); }
  get email() { return this.registerForm.get('email'); }
  get password() { return this.registerForm.get('password'); }
  get confirmedPassword() { return this.registerForm.get('confirmedPassword'); }
  get phone() { return this.registerForm.get('phone'); }
  get address() { return this.registerForm.get('address'); }

  submit() {
    if (this.registerForm.invalid) return;

    const user: User = {
      name: this.name?.value,
      email: this.email?.value,
      password: this.password?.value,
      phone: this.phone?.value,
      address: this.address?.value,
      role: 'customer',
      isActive: true
    };

    this.auth.register(user).subscribe({
      next: (newUser) => {
        this.auth.saveSession(newUser);
        this.router.navigateByUrl('/products');
      },
      error: () => {
        this.errorMessage = 'Registration failed. Please try again.';
      }
    });
  }
}