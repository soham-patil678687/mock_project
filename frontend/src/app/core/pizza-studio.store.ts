import { computed, inject } from '@angular/core';
import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
  withState,
} from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';
import { ToastController } from '@ionic/angular/standalone'; // or '@ionic/angular'
import {
  CartItem,
  CartItemPayload,
  CartService,
} from '../features/cart/services/cart.service';
import {
  Ingredient,
  IngredientService,
} from '../features/ingredients/services/ingredient.service';
import { Pizza } from '../features/pizza/models/pizza.model';
import { PizzaService } from '../features/pizza/services/pizza-service';

type PizzaStudioState = {
  pizzas: Pizza[];
  ingredients: Ingredient[];
  cartItems: CartItem[];
  isLoading: boolean;
  error: string | null;
};

const initialState: PizzaStudioState = {
  pizzas: [],
  ingredients: [],
  cartItems: [],
  isLoading: false,
  error: null,
};
//clean payload
const sanitizePayload = (payload: CartItemPayload): CartItemPayload => ({
  cartItemId: payload.cartItemId,
  pizza: {
    id: payload.pizza.id,
    name: payload.pizza.name,
    price: Number(payload.pizza.price) || 0,
    image: payload.pizza.image,
    description: payload.pizza.description,
    baseToppings: payload.pizza.baseToppings || [],
  },
  extraToppings: (payload.extraToppings || []).map((topping) => ({
    name: topping.name,
    price: Number(topping.price) || 0,
    quantity: Math.max(0, Number(topping.quantity) || 0),
  })),
  quantity: Math.max(0, Number(payload.quantity) || 0),
  totalPrice: Math.max(0, Number(payload.totalPrice) || 0),
});

export const PizzaStudioStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(({ pizzas, cartItems }) => ({
    hasPizzasLoaded: computed(() => pizzas().length > 0),
    isCartEmpty: computed(() => cartItems().length === 0),
    cartCount: computed(() =>
      cartItems().reduce((sum, item) => sum + (item.quantity || 0), 0),
    ),
    totalBill: computed(() =>
      cartItems().reduce(
        (sum, item) => sum + (Number(item.totalPrice) || 0),
        0,
      ),
    ),
    // Consolidated metadata for cart items: total quantities and base items
    cartMetadata: computed(() => {
      const totalQtyMap: Record<string, number> = {};
      const baseItemMap: Record<string, CartItem> = {};

      for (const item of cartItems()) {
        const pizzaId = item?.pizza?.id;
        if (!pizzaId) continue;

        // 1. Tally total quantity (including customized ones)
        totalQtyMap[pizzaId] =
          (totalQtyMap[pizzaId] || 0) + (item.quantity || 0);

        // 2. Identify the "Standard" row (no extras) for the +/- buttons
        const hasExtras = (item.extraToppings?.length || 0) > 0;
        if (!hasExtras) {
          baseItemMap[pizzaId] = item;
        }
      }

      return { totalQtyMap, baseItemMap };
    }),
  })),
  withMethods(
    (
      store,
      pizzaService = inject(PizzaService),
      ingredientService = inject(IngredientService),
      cartService = inject(CartService),
      toastController = inject(ToastController),
    ) => {
      const updateCart = async (payload: CartItemPayload) => {
        const safePayload = sanitizePayload(payload);
        const prevItems = store.cartItems();

        // OPTIMISTIC UPDATE: If editing an existing row, update UI immediately
        if (safePayload.cartItemId) {
          patchState(store, {
            cartItems: prevItems.map((item) =>
              item._id === safePayload.cartItemId
                ? { ...item, ...safePayload, _id: item._id }
                : item,
            ),
            error: null,
          });
        }

        try {
          const savedItem = await firstValueFrom(
            cartService.addOrUpdateCartItem(safePayload),
          );

          // RECONCILIATION: Sync UI with official Server Data
          patchState(store, (state) => {
            const idx = state.cartItems.findIndex(
              (item) => item._id === savedItem._id,
            );
            const next = [...state.cartItems];

            if (idx === -1) {
              next.push(savedItem); // New item added
            } else {
              next[idx] = savedItem; // Existing item updated
            }

            return { cartItems: next, error: null };
          });
        } catch {
          // UNDO: Roll back to previous state on server failure
          patchState(store, {
            cartItems: prevItems,
            error: 'Could not update basket',
          });
        }
      };
      //remove item completly from cart
      const removeFromCart = async (itemId: string) => {
        const prevItems = store.cartItems();
        //optimistic deletion
        patchState(store, {
          cartItems: prevItems.filter((item) => item._id !== itemId),
          error: null,
        });

        try {
          await firstValueFrom(cartService.deleteCartItem(itemId));
        } catch {
          patchState(store, {
            cartItems: prevItems,
            error: 'Failed to remove item',
          });
        }
      };
      //delte base pizza before custom pizza
      const updateBasePizzaQty = async (pizza: Pizza, nextTotalQty: number) => {
        const pizzaId = pizza._id;

        if (!pizzaId) return;

        const baseRow = store.cartMetadata().baseItemMap[pizzaId];

        const currentTotalQty = store.cartMetadata().totalQtyMap[pizzaId] || 0;

        const currentBaseQty = baseRow?.quantity || 0;

        const customizedQty = Math.max(0, currentTotalQty - currentBaseQty);

        const targetBaseQty = Math.max(0, nextTotalQty - customizedQty);

        if (!baseRow && nextTotalQty < currentTotalQty) {
          // IONIC TOAST: Non-blocking and mobile-friendly

          const toast = await toastController.create({
            message: 'This pizza is customized. Please modify it in your cart.',

            duration: 2500,

            position: 'bottom',

            color: 'dark', // or 'warning' to make it orange

            buttons: [
              {
                text: 'View Cart',

                handler: () => {
                  // Optional: Navigate to cart here if you have a router
                },
              },
            ],
          });

          await toast.present();

          return;
        }

        if (targetBaseQty === 0 && baseRow?._id) {
          await removeFromCart(baseRow._id);

          return;
        }

        if (targetBaseQty > 0) {
          const payload: CartItemPayload = {
            cartItemId: baseRow?._id,

            pizza: {
              id: pizzaId,

              name: pizza.name,

              price: Number(pizza.price) || 0,

              image: pizza.image,

              description: pizza.description,

              baseToppings: pizza.toppings || pizza.ingredients || [],
            },

            extraToppings: [],

            quantity: targetBaseQty,

            totalPrice: (Number(pizza.price) || 0) * targetBaseQty,
          };

          await updateCart(payload);
        }
      };

      return {
        async loadInitialData() {
          if (store.hasPizzasLoaded()) {
            return;
          }

          patchState(store, { isLoading: true, error: null });
          try {
            const [pizzas, ingredients, cartItems] = await Promise.all([
              firstValueFrom(pizzaService.getPizzas()),
              firstValueFrom(ingredientService.getIngredients()),
              firstValueFrom(cartService.getCartItems()),
            ]);

            patchState(store, {
              pizzas,
              ingredients,
              cartItems,
              isLoading: false,
              error: null,
            });
          } catch (err) {
            console.error('Failed to load initial data:', err);
            patchState(store, {
              isLoading: false,
              error: 'Failed to load initial data',
            });
          }
        },

        async refreshCart() {
          try {
            const cartItems = await firstValueFrom(cartService.getCartItems());
            patchState(store, { cartItems, error: null });
          } catch {
            patchState(store, { error: 'Failed to refresh cart' });
          }
        },

        updateCart,
        removeFromCart,
        updateBasePizzaQty,

        clearError() {
          patchState(store, { error: null });
        },
      };
    },
  ),
);
