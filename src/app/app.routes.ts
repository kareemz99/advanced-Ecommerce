import { Routes } from '@angular/router';
import { MainLayout } from './components/main-layout/main-layout';
import { HomeComponent } from './components/home/home';
import { ProductsPage } from './components/products-page/products-page';
import { ProductDetails } from './components/product-details/product-details';
import { Cart } from './components/cart/cart';
import { Register } from './components/register/register';
import { Login } from './components/login/login';
import { Checkout } from './components/checkout/checkout';
import { Orders } from './components/orders/orders';
import { AdminDashboard } from './components/admin/admin-dashboard/admin-dashboard';
import { AdminUsers } from './components/admin/admin-users/admin-users';
import { AdminProducts } from './components/admin/admin-products/admin-products';
import { AdminOrders } from './components/admin/admin-orders/admin-orders';
import { SellerDashboard } from './components/seller/seller-dashboard/seller-dashboard';
import { SellerProducts } from './components/seller/seller-products/seller-products';
import { SellerOrders } from './components/seller/seller-orders/seller-orders';
import { authGuard } from './guards/auth';
import { adminGuard } from './guards/admin';
import { sellerGuard } from './guards/seller';
import { Profile } from './components/profile/profile';
import { Wishlist } from './components/wishlist/wishlist';



export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', component: HomeComponent },
      { path: 'products', component: ProductsPage },
      { path: 'products/:id', component: ProductDetails },
      { path: 'cart', component: Cart, canActivate: [authGuard] },
      { path: 'checkout', component: Checkout, canActivate: [authGuard] },
      { path: 'orders', component: Orders, canActivate: [authGuard] },
      { path: 'register', component: Register },
      { path: 'login', component: Login },
      { path: 'admin', component: AdminDashboard, canActivate: [adminGuard] },
      { path: 'admin/users', component: AdminUsers, canActivate: [adminGuard] },
      { path: 'admin/products', component: AdminProducts, canActivate: [adminGuard] },
      { path: 'admin/orders', component: AdminOrders, canActivate: [adminGuard] },
      { path: 'seller', component: SellerDashboard, canActivate: [sellerGuard] },
      { path: 'seller/products', component: SellerProducts, canActivate: [sellerGuard] },
      { path: 'seller/orders', component: SellerOrders, canActivate: [sellerGuard] },
      { path: 'wishlist', component: Wishlist, canActivate: [authGuard] },
      { path: 'profile', component: Profile, canActivate: [authGuard] }
    ]
  },
  { path: '**', redirectTo: 'home' }
];