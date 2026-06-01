import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../../services/order';
import { ProductService } from '../../../services/product';
import { AuthService } from '../../../services/auth';
import { Order } from '../../../models/order';
import { Product } from '../../../models/product';

@Component({
  selector: 'app-seller-orders',
  imports: [CommonModule, RouterLink],
  templateUrl: './seller-orders.html',
  styleUrl: './seller-orders.css'
})
export class SellerOrders implements OnInit {
  myOrders: Order[] = [];
  myProducts: Product[] = [];
  sellerId: string = '';

  constructor(
    private orderService: OrderService,
    private productService: ProductService,
    private auth: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.sellerId = this.auth.getCurrentUser()?.id || '';
    this.productService.getAllProducts().subscribe(products => {
      this.myProducts = products.filter(p => p.sellerId === this.sellerId);
      this.orderService.getAllOrders().subscribe(orders => {
        this.myOrders = orders.filter(o =>
          o.items.some(i => this.myProducts.some(p => p.id === i.productId))
        );
        this.cdr.detectChanges();
      });
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'pending': return 'bg-warning text-dark';
      case 'processing': return 'bg-info text-dark';
      case 'shipped': return 'bg-primary';
      case 'delivered': return 'bg-success';
      case 'cancelled': return 'bg-danger';
      default: return 'bg-secondary';
    }
  }
}