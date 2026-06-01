import { Component, OnInit, AfterViewChecked, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart';
import { OrderService } from '../../services/order';
import { AuthService } from '../../services/auth';
import { CartItem } from '../../models/cart_item';
import { Order } from '../../models/order';

declare var paypal: any;

@Component({
  selector: 'app-checkout',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class Checkout implements OnInit, AfterViewChecked {
  cartItems: CartItem[] = [];
  userId: string = '';
  address: string = '';
  paymentMethod = signal<string>('cash');
  orderPlaced: boolean = false;
  paypalRendered: boolean = false;

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private auth: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.userId = this.auth.getCurrentUser()?.id || '';
    this.address = this.auth.getCurrentUser()?.address || '';
    this.cartService.getCartItems(this.userId).subscribe(items => {
      this.cartItems = [...items];
      this.cdr.detectChanges();
    });
  }

  ngAfterViewChecked(): void {
    if (this.paymentMethod() === 'paypal' && !this.paypalRendered) {
      const container = document.getElementById('paypal-button-container');
      if (container && typeof paypal !== 'undefined') {
        this.paypalRendered = true;
        container.innerHTML = '';
        paypal.Buttons({
          createOrder: (data: any, actions: any) => {
            return actions.order.create({
              purchase_units: [{
                amount: {
                  value: this.getTotal().toFixed(2)
                }
              }]
            });
          },
          onApprove: (data: any, actions: any) => {
            return actions.order.capture().then(() => {
              this.placeOrder();
            });
          },
          onError: (err: any) => {
            console.error('PayPal error:', err);
          }
        }).render('#paypal-button-container');
      }
    }

    if (this.paymentMethod() !== 'paypal') {
      this.paypalRendered = false;
    }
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
        this.cdr.detectChanges();
      });
    });
  }
}