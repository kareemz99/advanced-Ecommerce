import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { ProductService } from '../../services/product';
import { Product } from '../../models/product';
import { Card } from '../card/card';

@Component({
  selector: 'app-wishlist',
  imports: [CommonModule, RouterLink, Card],
  templateUrl: './wishlist.html',
//   styleUrl: './wishlist.css'
})
export class Wishlist implements OnInit {
  products = signal<Product[]>([]);
  loading = signal<boolean>(true);

  constructor(
    private auth: AuthService,
    private productService: ProductService
  ) {}

  ngOnInit(): void {
    const wishlistIds = this.auth.getCurrentUser()?.wishlist || [];
    if (wishlistIds.length === 0) {
      this.loading.set(false);
      return;
    }
    this.productService.getAllProducts().subscribe(all => {
      this.products.set(all.filter(p => wishlistIds.includes(String(p.id))));
      this.loading.set(false);
    });
  }
}