import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { OrderService } from '../../services/order';
import { HttpClient } from '@angular/common/http';
import { User } from '../../models/user';
import { Order } from '../../models/order';

@Component({
  selector: 'app-profile',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {
  user: User | null = null;
  orders: Order[] = [];
  profileForm: FormGroup;
  editMode: boolean = false;
  successMessage: string = '';
  private apiUrl = 'http://localhost:3020/users';

  constructor(
    private auth: AuthService,
    private orderService: OrderService,
    private http: HttpClient,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.profileForm = this.fb.group({
      name: ['', [Validators.required, Validators.pattern('[A-Za-z ]{3,}')]],
      phone: ['', Validators.required],
      address: ['', Validators.required],
      newPassword: [''],
      confirmPassword: ['']
});
  }

  ngOnInit(): void {
    this.user = this.auth.getCurrentUser();
    if (this.user) {
      this.profileForm.patchValue({
        name: this.user.name,
        phone: this.user.phone,
        address: this.user.address
      });
      this.orderService.getOrdersByUser(this.user.id!).subscribe(orders => {
        this.orders = orders.reverse();
        this.cdr.detectChanges();
      });
    }
  }

  get name() { return this.profileForm.get('name'); }
  get phone() { return this.profileForm.get('phone'); }
  get address() { return this.profileForm.get('address'); }

saveProfile(): void {
  if (this.profileForm.invalid || !this.user) return;
  const newPass = this.profileForm.get('newPassword')?.value;
  const confirmPass = this.profileForm.get('confirmPassword')?.value;
  if (newPass && newPass !== confirmPass) {
    this.successMessage = 'Passwords do not match!';
    return;
  }
  const updated: User = {
    ...this.user,
    name: this.profileForm.get('name')?.value,
    phone: this.profileForm.get('phone')?.value,
    address: this.profileForm.get('address')?.value,
    ...(newPass ? { password: newPass } : {})
  };
  this.http.put<User>(`${this.apiUrl}/${this.user.id}`, updated).subscribe(u => {
    this.auth.saveSession(u);
    this.user = u;
    this.editMode = false;
    this.successMessage = 'Profile updated successfully!';
    setTimeout(() => this.successMessage = '', 3000);
    this.cdr.detectChanges();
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