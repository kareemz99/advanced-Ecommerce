import { Component, Inject, Renderer2 } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DOCUMENT } from '@angular/common';
import { AuthService } from '../../services/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header {
  isDark: boolean = false;

  constructor(
    private renderer: Renderer2,
    @Inject(DOCUMENT) private document: Document,
    public auth: AuthService,
    private router: Router
  ) {}

  toggleTheme() {
    this.isDark = !this.isDark;
    this.renderer.setAttribute(this.document.body, 'data-bs-theme', this.isDark ? 'dark' : 'light');
  }

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}