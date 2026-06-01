import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product';
import { Product } from '../../models/product';
import { Card } from '../card/card';

@Component({
  selector: 'app-products-page',
  imports: [CommonModule, FormsModule, Card],
  templateUrl: './products-page.html',
  styleUrl: './products-page.css'
})
export class ProductsPage implements OnInit {
  allProducts: Product[] = [];
  filteredProducts: Product[] = [];
  brands: string[] = [];
  categories: string[] = [];
  searchTerm: string = '';
  selectedBrand: string = 'all';
  selectedCategory: string = 'all';
  minPrice: number | null = null;
  maxPrice: number | null = null;

  constructor(private productService: ProductService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.productService.getAllProducts().subscribe(products => {
      this.allProducts = products;
      this.filteredProducts = [...products];
      this.brands = [...new Set(products.map(p => p.brand))];
      this.categories = [...new Set(products.map(p => p.category))];
      this.cdr.detectChanges();
    });
  }

  applyFilters(): void {
    this.filteredProducts = this.allProducts.filter(p => {
      const matchBrand = this.selectedBrand === 'all' || p.brand === this.selectedBrand;
      const matchCategory = this.selectedCategory === 'all' || p.category === this.selectedCategory;
      const matchSearch = !this.searchTerm || p.title.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchMin = this.minPrice === null || p.price >= this.minPrice;
      const matchMax = this.maxPrice === null || p.price <= this.maxPrice;
      return matchBrand && matchCategory && matchSearch && matchMin && matchMax;
    });
  }
}