import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonContent,
  IonSpinner,
  IonIcon,
  NavController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  cartOutline,
  trashOutline,
  chevronBackOutline,
  arrowForwardOutline,
  pizzaOutline,
  alertCircleOutline,
} from 'ionicons/icons';
import { CartItem, CartItemPayload } from '../../services/cart.service';
import { CartItemComponent } from '../../components/cart-item/cart-item.component';
import { PizzaStudioStore } from '../../../../core/pizza-studio.store';

@Component({
  selector: 'app-cart-page',
  templateUrl: './cart-page.page.html',
  styleUrls: ['./cart-page.page.css'],
  standalone: true,
  imports: [
    IonContent,
    IonButton,
    IonSpinner,
    IonIcon,
    CommonModule,
    FormsModule,
    CartItemComponent,
  ],
})
export class CartPagePage implements OnInit {
  private store = inject(PizzaStudioStore);
  readonly navController = inject(NavController);

  readonly cartItems = this.store.cartItems;
  readonly isLoading = this.store.isLoading;
  readonly hasError = computed(() => !!this.store.error());

  // Total for the whole cart
  readonly checkoutTotal = this.store.totalBill;

  // Unique item count
  readonly checkoutCount = computed(() => this.cartItems().length);

  constructor() {
    addIcons({
      cartOutline,
      trashOutline,
      chevronBackOutline,
      arrowForwardOutline,
      pizzaOutline,
      alertCircleOutline,
    });
  }

  ngOnInit() {
    void this.store.loadInitialData();
  }

  lineUnitPrice(item: CartItem): number {
    const qty = Math.max(1, Number(item?.quantity) || 1);
    return (Number(item?.totalPrice) || 0) / qty;
  }

  extraToppingsFor(item: CartItem): string[] {
    return (item?.extraToppings || []).map((extra) =>
      extra.quantity > 1 ? `${extra.name} x${extra.quantity}` : extra.name,
    );
  }

  onQtyChange(nextQty: number, item: CartItem): void {
    if (nextQty <= 0) {
      this.onRemove(item);
      return;
    }

    // Logic for calculating base + extras
    const extrasPerPizza = (item.extraToppings || []).reduce(
      (sum, t) => sum + Number(t.price) * Number(t.quantity),
      0,
    );

    const newTotalPrice = (Number(item.pizza.price) + extrasPerPizza) * nextQty;

    const sanitizedExtras = (item.extraToppings || []).map((topping) => ({
      name: topping.name,
      price: Number(topping.price) || 0,
      quantity: Number(topping.quantity) || 0,
    }));

    const payload: CartItemPayload = {
      cartItemId: item._id,
      pizza: {
        id: item.pizza.id,
        name: item.pizza.name,
        price: Number(item.pizza.price) || 0,
        image: item.pizza.image,
        description: item.pizza.description,
        baseToppings: item.pizza.baseToppings || [],
      },
      extraToppings: sanitizedExtras,
      quantity: nextQty,
      totalPrice: newTotalPrice,
    };

    void this.store.updateCart(payload);
  }

  onRemove(item: CartItem): void {
    if (item?._id) {
      void this.store.removeFromCart(item._id);
    }
  }

  onCheckout(): void {
    // This is where you'd navigate to Payment
    console.log('Final Bill: ₹', this.checkoutTotal());
  }
}
