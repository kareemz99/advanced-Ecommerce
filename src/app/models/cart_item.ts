export interface CartItem {
  id?: string;
  productId: number;
  title: string;
  thumbnail: string;
  price: number;
  quantity: number;
  userId: string;
}