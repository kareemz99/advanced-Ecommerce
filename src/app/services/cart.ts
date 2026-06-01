import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, switchMap } from 'rxjs';
import { CartItem } from '../models/cart_item';

@Injectable({ providedIn: 'root' })
export class CartService {
  private apiUrl = 'http://localhost:3020/cartItems';
  private guestKey = 'guestCart';

  constructor(private http: HttpClient) {}

  getCartItems(userId: string): Observable<CartItem[]> {
    return this.http.get<CartItem[]>(`${this.apiUrl}?userId=${userId}`);
  }

  addToCart(newItem: CartItem): Observable<CartItem> {
    return this.getCartItems(newItem.userId).pipe(
      switchMap(items => {
        const existing = items.find(i => i.productId === newItem.productId);
        if (existing) {
          existing.quantity += newItem.quantity;
          return this.http.put<CartItem>(`${this.apiUrl}/${existing.id}`, existing);
        }
        return this.http.post<CartItem>(this.apiUrl, newItem);
      })
    );
  }

  updateItem(id: string, item: CartItem): Observable<CartItem> {
    return this.http.put<CartItem>(`${this.apiUrl}/${id}`, item);
  }

  removeItem(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  clearCart(userId: string): Observable<void> {
    return new Observable(observer => {
      this.getCartItems(userId).subscribe(items => {
        items.forEach(item => this.http.delete(`${this.apiUrl}/${item.id}`).subscribe());
        observer.next();
        observer.complete();
      });
    });
  }

  saveGuestCart(items: CartItem[]): void {
    localStorage.setItem(this.guestKey, JSON.stringify(items));
  }

  getGuestCart(): CartItem[] {
    const data = localStorage.getItem(this.guestKey);
    return data ? JSON.parse(data) : [];
  }

  clearGuestCart(): void {
    localStorage.removeItem(this.guestKey);
  }

  mergeGuestCart(userId: string): Observable<void> {
    return new Observable(observer => {
      const guestItems = this.getGuestCart();
      if (guestItems.length === 0) {
        observer.next();
        observer.complete();
        return;
      }
      let pending = guestItems.length;
      guestItems.forEach(item => {
        item.userId = userId;
        this.addToCart(item).subscribe(() => {
          pending--;
          if (pending === 0) {
            this.clearGuestCart();
            observer.next();
            observer.complete();
          }
        });
      });
    });
  }
}