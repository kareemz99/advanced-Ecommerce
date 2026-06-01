import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../../services/order';
import { AuthService } from '../../../services/auth';
import { ProductService } from '../../../services/product';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin-dashboard',
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css'
})
export class AdminDashboard implements OnInit {
  totalUsers: number = 0;
  totalProducts: number = 0;
  totalOrders: number = 0;
  totalRevenue: number = 0;

  constructor(
    private orderService: OrderService,
    private productService: ProductService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.productService.getAllProducts().subscribe(products => {
      this.totalProducts = products.length;
      this.cdr.detectChanges();
    });

    this.orderService.getAllOrders().subscribe(orders => {
      this.totalOrders = orders.length;
      this.totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
      this.cdr.detectChanges();
    });

    this.http.get<any[]>('http://localhost:3020/users').subscribe(users => {
      this.totalUsers = users.length;
      this.cdr.detectChanges();
    });
  }
}