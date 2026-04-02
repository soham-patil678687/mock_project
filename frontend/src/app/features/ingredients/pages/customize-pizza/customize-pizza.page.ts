import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonContent,
  IonIcon, // 1. Added IonIcon
  IonSpinner, // 2. Added IonSpinner for the button loader
  NavController,
} from '@ionic/angular/standalone';
import { ActivatedRoute } from '@angular/router';
import { addIcons } from 'ionicons'; // 3. Added for icons
import {
  chevronBackOutline,
  cartOutline,
  arrowForwardOutline,
} from 'ionicons/icons';

import { Ingredient } from '../../services/ingredient.service';
import { IngredientItemComponent } from '../../components/ingredient-item/ingredient-item.component';
import { CartItemPayload } from '../../../cart/services/cart.service';
import { PizzaService } from '../../../pizza/services/pizza-service';
import { Pizza } from '../../../pizza/models/pizza.model';
import { PizzaStudioStore } from '../../../../core/pizza-studio.store';

type SelectedIngredient = Ingredient & { quantity: number };

@Component({
  selector: 'app-customize-pizza',
  templateUrl: './customize-pizza.page.html',
  styleUrls: ['./customize-pizza.page.css'],
  standalone: true,
  imports: [
    IonContent,
    IonButton,
    IonIcon, // Add here
    IonSpinner, // Add here
    CommonModule,
    FormsModule,
    IngredientItemComponent,
  ],
})
export class CustomizePizzaPage implements OnInit {
  readonly navController = inject(NavController);
  private route = inject(ActivatedRoute);
  private pizzaService = inject(PizzaService);
  private store = inject(PizzaStudioStore);

  private readonly customPizzaDefaults: Pizza = {
    _id: '000000000000000000000001',
    name: 'Custom',
    price: 100,
    type: '',
    image:
      typeof window !== 'undefined'
        ? `${window.location.origin}/assets/images/custom.jpg`
        : 'assets/images/custom.jpg',
    description: 'Build your own pizza',
    ingredients: [],
    toppings: [],
  };

  pizza = signal<Pizza | null>(null);
  ingredients = signal<Ingredient[]>([]);
  selectedIngredients = signal<SelectedIngredient[]>([]);
  isLoading = signal(false);
  hasError = signal(false);
  isSaving = signal(false);

  constructor() {
    // 4. Initialize the icons used in the new "Beautiful" UI
    addIcons({ chevronBackOutline, cartOutline, arrowForwardOutline });
  }

  // ... (Your existing ngOnInit, ingredientKey, and quantityForIngredient stay exactly the same)

  ngOnInit() {
    const pizzaId = this.route.snapshot.paramMap.get('id');

    if (pizzaId) {
      this.loadPizzaById(pizzaId);
      return;
    }

    this.pizza.set({ ...this.customPizzaDefaults });
    this.loadIngredients();
  }

  private loadPizzaById(id: string): void {
    this.isLoading.set(true);
    this.hasError.set(false);

    const cachedPizza = this.store.pizzas().find((pizza) => pizza._id === id);
    if (cachedPizza) {
      this.pizza.set(cachedPizza);
      this.loadIngredients();
      return;
    }

    this.pizzaService.getPizzaById(id).subscribe({
      next: (pizza) => {
        if (!pizza?._id) {
          this.isLoading.set(false);
          this.hasError.set(true);
          return;
        }

        this.pizza.set(pizza);
        this.loadIngredients();
      },
      error: (err) => {
        console.error('Failed to fetch pizza by id', err);
        this.isLoading.set(false);
        this.hasError.set(true);
      },
    });
  }

  private loadIngredients() {
    const cachedIngredients = this.store.ingredients();
    if (cachedIngredients.length > 0) {
      this.ingredients.set(cachedIngredients);
      this.isLoading.set(false);
      return;
    }

    this.isLoading.set(true);
    void this.store
      .loadInitialData()
      .then(() => {
        this.ingredients.set(this.store.ingredients());
        this.isLoading.set(false);
      })
      .catch(() => {
        this.isLoading.set(false);
        this.hasError.set(true);
      });
  }

  // ... (Your existing onIngredientQuantityChange stays the same)

  // 5. Refined addToCart to match the new UI flow
  addToCart(): void {
    const pizza = this.pizza();
    if (!pizza) return;

    const pizzaId =
      pizza._id || this.customPizzaDefaults._id || '000000000000000000000001';

    this.isSaving.set(true);

    const extras = this.selectedIngredients().map((item) => ({
      name: item.name,
      price: item.price,
      quantity: item.quantity,
    }));

    const payload: CartItemPayload = {
      pizza: {
        id: pizzaId,
        name: pizza.name,
        price: pizza.price,
        image: pizza.image,
        description: pizza.description,
        baseToppings: pizza.toppings || pizza.ingredients || [],
      },
      extraToppings: extras,
      quantity: 1,
      totalPrice: this.totalPrice(),
    };

    void this.store
      .updateCart(payload)
      .then(() => {
        this.isSaving.set(false);
        this.navController.navigateForward('/pizza-menu');
      })
      .catch(() => {
        this.isSaving.set(false);
      });
  }

  // Computed properties stay the same
  extrasTotal = computed(() =>
    this.selectedIngredients().reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    ),
  );

  totalPrice = computed(() => (this.pizza()?.price || 0) + this.extrasTotal());

  quantityForIngredient(ingredient: Ingredient): number {
    const key = ingredient._id || ingredient.name;
    const selected = this.selectedIngredients().find(
      (item) => (item._id || item.name) === key,
    );
    return selected?.quantity || 0;
  }

  onIngredientQuantityChange(ingredient: Ingredient, nextQty: number): void {
    const key = ingredient._id || ingredient.name;
    if (nextQty <= 0) {
      this.selectedIngredients.update((items) =>
        items.filter((item) => (item._id || item.name) !== key),
      );
      return;
    }

    this.selectedIngredients.update((items) => {
      const index = items.findIndex((item) => (item._id || item.name) === key);
      if (index === -1) {
        return [...items, { ...ingredient, quantity: nextQty }];
      }
      const next = [...items];
      next[index] = { ...next[index], quantity: nextQty };
      return next;
    });
  }
}
