import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { User } from '../../../models/user';

@Component({
  selector: 'app-admin-users',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './admin-users.html',
  styleUrl: './admin-users.css'
})
export class AdminUsers implements OnInit {
  users: User[] = [];
  private apiUrl = 'http://localhost:3020/users';

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.http.get<User[]>(this.apiUrl).subscribe(users => {
      this.users = users;
      this.cdr.detectChanges();
    });
  }

  toggleActive(user: User): void {
    user.isActive = !user.isActive;
    this.http.put(`${this.apiUrl}/${user.id}`, user).subscribe();
  }

  changeRole(user: User, role: string): void {
    user.role = role as 'customer' | 'seller' | 'admin';
    this.http.put(`${this.apiUrl}/${user.id}`, user).subscribe(() => {
      this.cdr.detectChanges();
    });
  }
}