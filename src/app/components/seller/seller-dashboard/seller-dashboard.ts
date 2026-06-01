import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../../services/product';
import { OrderService } from '../../../services/order';
import { AuthService } from '../../../services/auth';
import { Product } from '../../../models/product';
import { Order } from '../../../models/order';

@Component({
  selector: 'app-seller-dashboard',
  imports: [CommonModule, RouterLink],
  templateUrl: './seller-dashboard.html',
  styleUrl: './seller-dashboard.css'
})
export class SellerDashboard implements OnInit {
  myProducts: Product[] = [];
  myOrders: Order[] = [];
  sellerId: string = '';

  constructor(
    private productService: ProductService,
    private orderService: OrderService,
    private auth: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.sellerId = this.auth.getCurrentUser()?.id || '';

    this.productService.getAllProducts().subscribe(products => {
      this.myProducts = products.filter(p => p.sellerId === this.sellerId);
      this.cdr.detectChanges();
    });

    this.orderService.getAllOrders().subscribe(orders => {
      this.myOrders = orders.filter(o =>
        o.items.some(i => this.myProducts.some(p => p.id === i.productId))
      );
      this.cdr.detectChanges();
    });
  }
}