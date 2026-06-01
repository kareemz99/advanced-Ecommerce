import { Component, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Product } from '../../models/product';
import { CartService } from '../../services/cart';
import { ProductService } from '../../services/product';
import { CartItem } from '../../models/cart_item';
import { Zoom } from '../../directives/zoom';
import { ShortDescription } from '../../pipes/short-description';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-card',
  imports: [CommonModule, RouterLink, FormsModule, Zoom, ShortDescription],
  templateUrl: './card.html',
  styleUrl: './card.css'
})
export class Card {
  @Input() product!: Product;
  quantity: number = 1;
  message: string = '';
  inWishlist = signal<boolean>(false);

  constructor(
    private cartService: CartService,
    private productService: ProductService,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.inWishlist.set(this.auth.isInWishlist(String(this.product.id)));
  }

  toggleWishlist(): void {
    if (!this.auth.isLoggedIn()) {
      this.message = 'Login to save wishlist!';
      setTimeout(() => this.message = '', 2000);
      return;
    }
    this.auth.toggleWishlist(String(this.product.id)).subscribe(updatedUser => {
      this.auth.saveSession(updatedUser);
      this.inWishlist.set(this.auth.isInWishlist(String(this.product.id)));
    });
  }

  buy(): void {
    if (this.quantity < 1) this.quantity = 1;
    if (this.quantity > this.product.stock) this.quantity = this.product.stock;

    const item: CartItem = {
      productId: this.product.id,
      title: this.product.title,
      thumbnail: this.product.thumbnail,
      price: this.product.price,
      quantity: this.quantity,
      userId: this.auth.getCurrentUser()?.id || 'guest'
    };

    if (!this.auth.isLoggedIn()) {
      const guestCart = this.cartService.getGuestCart();
      const existing = guestCart.find(i => i.productId === item.productId);
      if (existing) {
        existing.quantity += item.quantity;
      } else {
        guestCart.push(item);
      }
      this.cartService.saveGuestCart(guestCart);
      this.product.stock -= this.quantity;
      this.productService.updateProduct(this.product.id, this.product).subscribe();
      this.message = 'Saved! Login to checkout.';
      setTimeout(() => this.message = '', 2000);
      this.quantity = 1;
      return;
    }

    this.cartService.addToCart(item).subscribe(() => {
      this.product.stock -= this.quantity;
      this.productService.updateProduct(this.product.id, this.product).subscribe();
      this.message = 'Added to cart!';
      setTimeout(() => this.message = '', 2000);
      this.quantity = 1;
    });
  }
}