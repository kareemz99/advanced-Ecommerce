import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Observable, map } from 'rxjs';
import { User } from '../models/user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'http://localhost:3020/users';
  currentUser = signal<User | null>(this.getCurrentUser());

  constructor(private http: HttpClient) {}

  register(user: User): Observable<User> {
    return this.http.post<User>(this.apiUrl, { ...user, wishlist: [] });
  }

  login(email: string, password: string): Observable<User | null> {
    return this.http.get<User[]>(`${this.apiUrl}?email=${email}&password=${password}`).pipe(
      map(users => users.length > 0 ? users[0] : null)
    );
  }

  saveSession(user: User): void {
    localStorage.setItem('currentUser', JSON.stringify(user));
    this.currentUser.set(user);
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    this.currentUser.set(null);
  }

  getCurrentUser(): User | null {
    const data = localStorage.getItem('currentUser');
    return data ? JSON.parse(data) : null;
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('currentUser');
  }

  isAdmin(): boolean {
    return this.getCurrentUser()?.role === 'admin';
  }

  isSeller(): boolean {
    return this.getCurrentUser()?.role === 'seller';
  }

  toggleWishlist(productId: string): Observable<User> {
    const user = this.getCurrentUser();
    if (!user) throw new Error('Not logged in');
    const wishlist = user.wishlist || [];
    const updated: User = {
      ...user,
      wishlist: wishlist.includes(productId)
        ? wishlist.filter(id => id !== productId)
        : [...wishlist, productId]
    };
    return this.http.put<User>(`${this.apiUrl}/${user.id}`, updated);
  }

  isInWishlist(productId: string): boolean {
    return (this.getCurrentUser()?.wishlist || []).includes(productId);
  }
}