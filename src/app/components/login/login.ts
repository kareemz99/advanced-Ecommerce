import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  loginForm: FormGroup;
  errorMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private cartService: CartService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  get email() { return this.loginForm.get('email'); }
  get password() { return this.loginForm.get('password'); }

  submit() {
    if (this.loginForm.invalid) return;
    this.auth.login(this.email?.value, this.password?.value).subscribe(user => {
      if (user) {
        this.auth.saveSession(user);
        this.cartService.mergeGuestCart(user.id!).subscribe(() => {
          this.router.navigateByUrl('/home');
        });
      } else {
        this.errorMessage = 'Invalid email or password.';
      }
    });
  }
}