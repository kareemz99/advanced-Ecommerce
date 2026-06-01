import { Component, OnInit, ChangeDetectorRef, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product';
import { AuthService } from '../../services/auth';
import { Product, Review } from '../../models/product';

@Component({
  selector: 'app-product-details',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css'
})
export class ProductDetails implements OnInit {
  product: Product | null = null;
  id: number = 0;

  newRating = signal<number>(5);
  newComment = signal<string>('');
  reviewSubmitted = signal<boolean>(false);
  alreadyReviewed = signal<boolean>(false);

  constructor(
    private active: ActivatedRoute,
    private productService: ProductService,
    public auth: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.active.paramMap.subscribe(param => {
      this.id = Number(param.get('id'));
      this.productService.getProductByID(this.id).subscribe(product => {
        this.product = product;
        const userEmail = this.auth.getCurrentUser()?.email;
        if (userEmail) {
          this.alreadyReviewed.set(
            product.reviews.some(r => r.reviewerEmail === userEmail)
          );
        }
        this.cdr.detectChanges();
      });
    });
  }

  getRatingStars(rating: number): string {
    return '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating));
  }

  submitReview(): void {
    if (!this.product || !this.auth.isLoggedIn()) return;
    const user = this.auth.getCurrentUser()!;

    const review: Review = {
      rating: this.newRating(),
      comment: this.newComment(),
      date: new Date().toISOString(),
      reviewerName: user.name,
      reviewerEmail: user.email
    };

    const updatedReviews = [...this.product.reviews, review];
    const avgRating = updatedReviews.reduce((sum, r) => sum + r.rating, 0) / updatedReviews.length;

    const updatedProduct: Product = {
      ...this.product,
      reviews: updatedReviews,
      rating: Math.round(avgRating * 10) / 10
    };

    this.productService.updateProduct(this.product.id, updatedProduct).subscribe(p => {
      this.product = p;
      this.reviewSubmitted.set(true);
      this.alreadyReviewed.set(true);
      this.newComment.set('');
      this.newRating.set(5);
      this.cdr.detectChanges();
    });
  }
}