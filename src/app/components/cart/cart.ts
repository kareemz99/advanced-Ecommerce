import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart';
import { CartItem } from '../../models/cart_item';
import { AuthService } from '../../services/auth';
import { ProductService } from '../../services/product';

@Component({
  selector: 'app-cart',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class Cart implements OnInit {
  cartItems: CartItem[] = [];
  userId: string = '';

  constructor(
    private cartService: CartService,
    private auth: AuthService,
    private productService: ProductService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.userId = this.auth.getCurrentUser()?.id || '';
    this.loadCart();
  }

  loadCart(): void {
    this.cartService.getCartItems(this.userId).subscribe(items => {
      this.cartItems = [...items];
      this.cdr.detectChanges();
    });
  }

  private replaceItem(updated: CartItem): void {
    this.cartItems = this.cartItems.map(i => i.id === updated.id ? { ...updated } : i);
    this.cdr.detectChanges();
  }

  increaseQty(item: CartItem): void {
    this.productService.getProductByID(item.productId).subscribe(product => {
      if (product.stock === 0) return;
      const updated = { ...item, quantity: item.quantity + 1 };
      product.stock--;
      this.cartService.updateItem(updated.id!, updated).subscribe(() => {
        this.productService.updateProduct(product.id, product).subscribe();
        this.replaceItem(updated);
      });
    });
  }

  decreaseQty(item: CartItem): void {
    if (item.quantity === 1) {
      this.removeItem(item);
      return;
    }
    this.productService.getProductByID(item.productId).subscribe(product => {
      const updated = { ...item, quantity: item.quantity - 1 };
      product.stock++;
      this.cartService.updateItem(updated.id!, updated).subscribe(() => {
        this.productService.updateProduct(product.id, product).subscribe();
        this.replaceItem(updated);
      });
    });
  }

  removeItem(item: CartItem): void {
    this.productService.getProductByID(item.productId).subscribe(product => {
      product.stock += item.quantity;
      this.productService.updateProduct(product.id, product).subscribe();
      this.cartService.removeItem(item.id!).subscribe(() => {
        this.cartItems = this.cartItems.filter(i => i.id !== item.id);
        this.cdr.detectChanges();
      });
    });
  }

  getTotal(): number {
    return this.cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  clearCart(): void {
    this.cartItems.forEach(item => {
      this.productService.getProductByID(item.productId).subscribe(product => {
        product.stock += item.quantity;
        this.productService.updateProduct(product.id, product).subscribe();
      });
    });
    this.cartService.clearCart(this.userId).subscribe(() => {
      this.cartItems = [];
      this.cdr.detectChanges();
    });
  }
}