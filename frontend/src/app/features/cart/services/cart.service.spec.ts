import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { CartService, CartItem, CartItemPayload } from './cart.service';

describe('CartService', () => {
  let service: CartService;
  let httpMock: HttpTestingController;
  const API_URL = 'http://localhost:3000/cart';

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
      quantity: 2,
      totalPrice: 28,
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CartService],
    });

    service = TestBed.inject(CartService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch all cart items', () => {
    const mockResponse = { success: true, data: mockCartItems };

    service.getCartItems().subscribe((items) => {
      expect(items.length).toBe(2);
      expect(items[0].pizza.name).toBe('Margherita');
      expect(items[1].extraToppings.length).toBe(1);
    });

    const req = httpMock.expectOne(API_URL);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should return empty array when cart is empty', () => {
    const mockResponse = { success: true, data: [] };

    service.getCartItems().subscribe((items) => {
      expect(items).toEqual([]);
    });

    const req = httpMock.expectOne(API_URL);
    req.flush(mockResponse);
  });

  it('should add new cart item', () => {
    const newPayload: CartItemPayload = {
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
    const mockResponse = { success: true, data: mockCartItems[0] };

    service.addOrUpdateCartItem(newPayload).subscribe((item) => {
      expect(item._id).toBe('c1');
      expect(item.pizza.name).toBe('Margherita');
      expect(item.quantity).toBe(1);
    });

    const req = httpMock.expectOne(API_URL);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newPayload);
    req.flush(mockResponse);
  });

  it('should update existing cart item', () => {
    const updatePayload: CartItemPayload = {
      cartItemId: 'c1',
      pizza: {
        id: 'p1',
        name: 'Margherita',
        price: 10,
        image: 'margherita.jpg',
        description: 'Classic cheese pizza',
        baseToppings: ['cheese', 'basil'],
      },
      extraToppings: [],
      quantity: 3,
      totalPrice: 30,
    };
    const mockResponse = {
      success: true,
      data: { ...mockCartItems[0], quantity: 3, totalPrice: 30 },
    };

    service.addOrUpdateCartItem(updatePayload).subscribe((item) => {
      expect(item.quantity).toBe(3);
      expect(item.totalPrice).toBe(30);
    });

    const req = httpMock.expectOne(API_URL);
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);
  });

  it('should delete cart item', () => {
    const mockResponse = { success: true, message: 'Item deleted' };

    service.deleteCartItem('c1').subscribe(() => {
      expect(true).toBeTrue();
    });

    const req = httpMock.expectOne(`${API_URL}/c1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(mockResponse);
  });

  it('should handle error when fetching cart items', () => {
    service.getCartItems().subscribe(
      () => fail('should have failed'),
      (error) => {
        expect(error).toBeDefined();
      },
    );

    const req = httpMock.expectOne(API_URL);
    req.error(new ErrorEvent('network error'));
  });

  it('should handle error when adding/updating cart item', () => {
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

    service.addOrUpdateCartItem(payload).subscribe(
      () => fail('should have failed'),
      (error) => {
        expect(error).toBeDefined();
      },
    );

    const req = httpMock.expectOne(API_URL);
    req.error(new ErrorEvent('server error'));
  });

  it('should handle error when deleting cart item', () => {
    service.deleteCartItem('c1').subscribe(
      () => fail('should have failed'),
      (error) => {
        expect(error).toBeDefined();
      },
    );

    const req = httpMock.expectOne(`${API_URL}/c1`);
    req.error(new ErrorEvent('server error'));
  });
});
