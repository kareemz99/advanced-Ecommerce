import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../services/product';
import { AuthService } from '../../../services/auth';
import { Product } from '../../../models/product';

@Component({
  selector: 'app-seller-products',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './seller-products.html',
  styleUrl: './seller-products.css'
})
export class SellerProducts implements OnInit {
  myProducts: Product[] = [];
  sellerId: string = '';
  editingProduct: Product | null = null;
  showAddForm: boolean = false;
  newProduct: Partial<Product> = {};

  constructor(
    private productService: ProductService,
    private auth: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.sellerId = this.auth.getCurrentUser()?.id || '';
    this.loadProducts();
  }

  loadProducts(): void {
    this.productService.getAllProducts().subscribe(products => {
      this.myProducts = products.filter(p => p.sellerId === this.sellerId);
      this.cdr.detectChanges();
    });
  }

  startEdit(product: Product): void {
    this.editingProduct = { ...product };
  }

  saveEdit(): void {
    if (!this.editingProduct) return;
    this.productService.updateProduct(this.editingProduct.id, this.editingProduct).subscribe(() => {
      this.loadProducts();
      this.editingProduct = null;
    });
  }

  cancelEdit(): void {
    this.editingProduct = null;
  }

  deleteProduct(id: number): void {
    this.productService.deleteProduct(id).subscribe(() => {
      this.myProducts = this.myProducts.filter(p => p.id !== id);
      this.cdr.detectChanges();
    });
  }

  addProduct(): void {
    const product: Product = {
      ...this.newProduct as Product,
      sellerId: this.sellerId,
      rating: 0,
      reviews: [],
      tags: [],
      discountPercentage: 0,
      minimumOrderQuantity: 1,
      images: [this.newProduct.thumbnail || '']
    };
    this.productService.createProduct(product).subscribe(() => {
      this.loadProducts();
      this.showAddForm = false;
      this.newProduct = {};
    });
  }
}