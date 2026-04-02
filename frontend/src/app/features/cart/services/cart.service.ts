import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface CartItemPayload {
  cartItemId?: string;
  pizza: {
    id: string;
    name: string;
    price: number;
    image: string;
    description: string;
    baseToppings: string[];
  };
  extraToppings: Array<{ name: string; price: number; quantity: number }>;
  quantity: number;
  totalPrice: number;
}

export interface CartItem {
  _id: string;
  pizza: {
    id: string;
    name: string;
    price: number;
    image: string;
    description: string;
    baseToppings: string[];
  };
  extraToppings: Array<{ name: string; price: number; quantity: number }>;
  quantity: number;
  totalPrice: number;
}

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiBaseUrl}/cart`;

  getCartItems(): Observable<CartItem[]> {
    return this.http
      .get<{ success?: boolean; data?: CartItem[] }>(this.API_URL)
      .pipe(map((response) => response?.data ?? []));
  }

  addOrUpdateCartItem(payload: CartItemPayload): Observable<CartItem> {
    return this.http
      .post<{ success?: boolean; data?: CartItem }>(this.API_URL, payload)
      .pipe(map((response) => response?.data as CartItem));
  }

  deleteCartItem(cartItemId: string): Observable<void> {
    return this.http
      .delete<{
        success?: boolean;
        message?: string;
      }>(`${this.API_URL}/${cartItemId}`)
      .pipe(map(() => void 0));
  }
}
