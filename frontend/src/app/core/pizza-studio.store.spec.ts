import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { PizzaStudioStore } from './pizza-studio.store';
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

describe('PizzaStudioStore', () => {
  let store: InstanceType<typeof PizzaStudioStore>;
  let cartServiceMock: jasmine.SpyObj<CartService>;
  let pizzaServiceMock: jasmine.SpyObj<PizzaService>;
  let ingredientServiceMock: jasmine.SpyObj<IngredientService>;

  const mockPizzas: Pizza[] = [
    {
      _id: 'p1',
      name: 'Margherita',
      type: 'vegetarian',
      price: 10,
      image: 'margherita.jpg',
      description: 'Classic cheese pizza',
      toppings: ['cheese', 'basil'],
    },
  ];

  const mockIngredients: Ingredient[] = [
    { _id: 'i1', name: 'Cheese', price: 2, image: 'cheese.jpg' },
  ];

  const mockCartItems: CartItem[] = [
    {
      _id: 'c1',
      pizza: {
        id: 'p1',
        name: 'Margherita',
        price: 10,
        image: 'margherita.jpg',
        description: 'Classic cheese pizza',
        baseToppings: ['cheese', 'basil'],
      },
      extraToppings: [],
      quantity: 1,
      totalPrice: 10,
    },
  ];

  beforeEach(() => {
    cartServiceMock = jasmine.createSpyObj('CartService', [
      'getCartItems',
      'addOrUpdateCartItem',
      'deleteCartItem',
    ]);
    pizzaServiceMock = jasmine.createSpyObj('PizzaService', ['getPizzas']);
    ingredientServiceMock = jasmine.createSpyObj('IngredientService', [
      'getIngredients',
    ]);

    TestBed.configureTestingModule({
      providers: [
        PizzaStudioStore,
        { provide: CartService, useValue: cartServiceMock },
        { provide: PizzaService, useValue: pizzaServiceMock },
        { provide: IngredientService, useValue: ingredientServiceMock },
      ],
    });

    store = TestBed.inject(PizzaStudioStore);
  });

  it('should initialize with default state', () => {
    expect(store.pizzas()).toEqual([]);
    expect(store.ingredients()).toEqual([]);
    expect(store.cartItems()).toEqual([]);
    expect(store.isLoading()).toBeFalse();
    expect(store.error()).toBeNull();
    expect(store.isCartEmpty()).toBeTrue();
    expect(store.totalBill()).toBe(0);
  });

  it('should load initial data successfully', async () => {
    pizzaServiceMock.getPizzas.and.returnValue(of(mockPizzas));
    ingredientServiceMock.getIngredients.and.returnValue(of(mockIngredients));
    cartServiceMock.getCartItems.and.returnValue(of(mockCartItems));

    await store.loadInitialData();

    expect(store.pizzas()).toEqual(mockPizzas);
    expect(store.ingredients()).toEqual(mockIngredients);
    expect(store.cartItems()).toEqual(mockCartItems);
    expect(store.hasPizzasLoaded()).toBeTrue();
    expect(store.error()).toBeNull();
  });

  it('should set error when initial load fails', async () => {
    pizzaServiceMock.getPizzas.and.returnValue(
      throwError(() => new Error('load fail')),
    );
    ingredientServiceMock.getIngredients.and.returnValue(of([]));
    cartServiceMock.getCartItems.and.returnValue(of([]));

    await store.loadInitialData();

    expect(store.error()).toBe('Failed to load initial data');
    expect(store.isLoading()).toBeFalse();
  });

  it('should not reload once pizzas are loaded', async () => {
    pizzaServiceMock.getPizzas.and.returnValue(of(mockPizzas));
    ingredientServiceMock.getIngredients.and.returnValue(of(mockIngredients));
    cartServiceMock.getCartItems.and.returnValue(of([]));

    await store.loadInitialData();
    await store.loadInitialData();

    expect(pizzaServiceMock.getPizzas).toHaveBeenCalledTimes(1);
    expect(ingredientServiceMock.getIngredients).toHaveBeenCalledTimes(1);
    expect(cartServiceMock.getCartItems).toHaveBeenCalledTimes(1);
  });

  it('should refresh cart successfully', async () => {
    cartServiceMock.getCartItems.and.returnValue(of(mockCartItems));

    await store.refreshCart();

    expect(store.cartItems()).toEqual(mockCartItems);
    expect(store.error()).toBeNull();
  });

  it('should set error when refresh cart fails', async () => {
    cartServiceMock.getCartItems.and.returnValue(
      throwError(() => new Error('network fail')),
    );

    await store.refreshCart();

    expect(store.error()).toBe('Failed to refresh cart');
  });

  it('should add cart item when updateCart succeeds', async () => {
    const payload: CartItemPayload = {
      pizza: {
        id: 'p1',
        name: 'Margherita',
        price: 10,
        image: 'margherita.jpg',
        description: 'Classic cheese pizza',
        baseToppings: ['cheese', 'basil'],
      },
      extraToppings: [],
      quantity: 1,
      totalPrice: 10,
    };
    cartServiceMock.addOrUpdateCartItem.and.returnValue(of(mockCartItems[0]));

    await store.updateCart(payload);

    expect(store.cartItems().length).toBe(1);
    expect(store.cartItems()[0]._id).toBe('c1');
    expect(store.error()).toBeNull();
  });

  it('should remove cart item when removeFromCart succeeds', async () => {
    pizzaServiceMock.getPizzas.and.returnValue(of(mockPizzas));
    ingredientServiceMock.getIngredients.and.returnValue(of(mockIngredients));
    cartServiceMock.getCartItems.and.returnValue(of(mockCartItems));
    cartServiceMock.deleteCartItem.and.returnValue(of(void 0));

    await store.loadInitialData();
    await store.removeFromCart('c1');

    expect(store.cartItems()).toEqual([]);
    expect(store.error()).toBeNull();
  });

  it('should rollback and set error when removeFromCart fails', async () => {
    pizzaServiceMock.getPizzas.and.returnValue(of(mockPizzas));
    ingredientServiceMock.getIngredients.and.returnValue(of(mockIngredients));
    cartServiceMock.getCartItems.and.returnValue(of(mockCartItems));
    cartServiceMock.deleteCartItem.and.returnValue(
      throwError(() => new Error('server fail')),
    );

    await store.loadInitialData();
    await store.removeFromCart('c1');

    expect(store.cartItems()).toEqual(mockCartItems);
    expect(store.error()).toBe('Failed to remove item');
  });

  it('should clear existing error', async () => {
    cartServiceMock.getCartItems.and.returnValue(
      throwError(() => new Error('network fail')),
    );

    await store.refreshCart();
    expect(store.error()).toBe('Failed to refresh cart');

    store.clearError();
    expect(store.error()).toBeNull();
  });

  it('should handle error when updateCart fails after initial optimistic update', async () => {
    const payload: CartItemPayload = {
      pizza: {
        id: 'p1',
        name: 'Margherita',
        price: 10,
        image: 'margherita.jpg',
        description: 'Classic cheese pizza',
        baseToppings: ['cheese', 'basil'],
      },
      extraToppings: [],
      quantity: 1,
      totalPrice: 10,
    };
    cartServiceMock.addOrUpdateCartItem.and.returnValue(
      throwError(() => new Error('server error')),
    );

    await store.updateCart(payload);

    expect(store.error()).toBe('Could not update basket');
    expect(store.cartItems()).toEqual([]);
  });

  it('should compute totalBill and cartCount correctly with multiple items', async () => {
    const items: CartItem[] = [
      {
        _id: 'c1',
        pizza: {
          id: 'p1',
          name: 'Margherita',
          price: 10,
          image: 'margherita.jpg',
          description: 'Classic cheese pizza',
          baseToppings: ['cheese', 'basil'],
        },
        extraToppings: [],
        quantity: 2,
        totalPrice: 20,
      },
      {
        _id: 'c2',
        pizza: {
          id: 'p2',
          name: 'Pepperoni',
          price: 12,
          image: 'pepperoni.jpg',
          description: 'Spicy meat pizza',
          baseToppings: ['pepperoni'],
        },
        extraToppings: [{ name: 'extra cheese', price: 2, quantity: 1 }],
        quantity: 1,
        totalPrice: 14,
      },
    ];
    cartServiceMock.getCartItems.and.returnValue(of(items));
    pizzaServiceMock.getPizzas.and.returnValue(of(mockPizzas));
    ingredientServiceMock.getIngredients.and.returnValue(of(mockIngredients));

    await store.loadInitialData();

    expect(store.totalBill()).toBe(34);
    expect(store.cartCount()).toBe(3);
    expect(store.isCartEmpty()).toBeFalse();
  });

  it('should compute totalQtyPerPizza correctly with multiple items per pizza', async () => {
    const multipleItems: CartItem[] = [
      mockCartItems[0],
      {
        ...mockCartItems[0],
        _id: 'c2',
        quantity: 2,
        totalPrice: 20,
      },
    ];
    cartServiceMock.getCartItems.and.returnValue(of(multipleItems));
    pizzaServiceMock.getPizzas.and.returnValue(of(mockPizzas));
    ingredientServiceMock.getIngredients.and.returnValue(of(mockIngredients));

    await store.loadInitialData();

    const metadata = store.cartMetadata();
    expect(metadata.totalQtyMap['p1']).toBe(3);
  });

  it('should compute baseCartItemMap correctly with mixed base and extras', async () => {
    const itemsWithExtras: CartItem[] = [
      mockCartItems[0],
      {
        _id: 'c2',
        pizza: {
          id: 'p2',
          name: 'Pepperoni',
          price: 12,
          image: 'pepperoni.jpg',
          description: 'Spicy meat pizza',
          baseToppings: ['pepperoni'],
        },
        extraToppings: [{ name: 'extra cheese', price: 2, quantity: 1 }],
        quantity: 1,
        totalPrice: 14,
      },
    ];
    cartServiceMock.getCartItems.and.returnValue(of(itemsWithExtras));
    pizzaServiceMock.getPizzas.and.returnValue(of(mockPizzas));
    ingredientServiceMock.getIngredients.and.returnValue(of(mockIngredients));

    await store.loadInitialData();

    const metadata = store.cartMetadata();
    expect(metadata.baseItemMap['p1']).toEqual(mockCartItems[0]);
    expect(metadata.baseItemMap['p2']).toBeUndefined();
  });
});
