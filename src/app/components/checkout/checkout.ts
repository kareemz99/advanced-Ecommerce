import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart';
import { OrderService } from '../../services/order';
import { AuthService } from '../../services/auth';
import { CartItem } from '../../models/cart_item';
import { Order } from '../../models/order';

@Component({
  selector: 'app-checkout',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class Checkout implements OnInit {
  cartItems: CartItem[] = [];
  userId: string = '';
  address: string = '';
  paymentMethod = signal<string>('cash');
  orderPlaced: boolean = false;

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.userId = this.auth.getCurrentUser()?.id || '';
    this.address = this.auth.getCurrentUser()?.address || '';
    this.cartService.getCartItems(this.userId).subscribe(items => {
      this.cartItems = [...items];
    });
  }

  getTotal(): number {
    return this.cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  placeOrder(): void {
    if (!this.address || this.cartItems.length === 0) return;

    const order: Order = {
      userId: this.userId,
      items: this.cartItems.map(i => ({
        productId: i.productId,
        title: i.title,
        thumbnail: i.thumbnail,
        price: i.price,
        quantity: i.quantity
      })),
      total: this.getTotal(),
      status: 'pending',
      paymentMethod: this.paymentMethod(),
      address: this.address,
      date: new Date().toISOString()
    };

    this.orderService.placeOrder(order).subscribe(() => {
      this.cartService.clearCart(this.userId).subscribe(() => {
        this.orderPlaced = true;
      });
    });
  }
}