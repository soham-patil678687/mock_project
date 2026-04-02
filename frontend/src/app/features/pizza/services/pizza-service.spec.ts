import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { PizzaService } from './pizza-service';
import { Pizza } from '../models/pizza.model';

describe('PizzaService', () => {
  let service: PizzaService;
  let httpMock: HttpTestingController;
  const API_URL = 'http://localhost:3000/pizza';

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
    {
      _id: 'p2',
      name: 'Pepperoni',
      type: 'meat',
      price: 12,
      image: 'pepperoni.jpg',
      description: 'Spicy meat pizza',
      toppings: ['pepperoni'],
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PizzaService],
    });

    service = TestBed.inject(PizzaService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch all pizzas and map response data', () => {
    const mockResponse = { success: true, data: mockPizzas };

    service.getPizzas().subscribe((pizzas) => {
      expect(pizzas.length).toBe(2);
      expect(pizzas[0].name).toBe('Margherita');
      expect(pizzas[1].name).toBe('Pepperoni');
    });

    const req = httpMock.expectOne(API_URL);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should return empty array when API response has no data', () => {
    const mockResponse = { success: true, data: undefined };

    service.getPizzas().subscribe((pizzas) => {
      expect(pizzas).toEqual([]);
    });

    const req = httpMock.expectOne(API_URL);
    req.flush(mockResponse);
  });

  it('should fetch single pizza by ID', () => {
    const mockResponse = { success: true, data: mockPizzas[0] };

    service.getPizzaById('p1').subscribe((pizza) => {
      expect(pizza).toEqual(mockPizzas[0]);
      expect(pizza?.name).toBe('Margherita');
    });

    const req = httpMock.expectOne(`${API_URL}/p1`);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should return null when pizza not found', () => {
    const mockResponse = { success: false, data: undefined };

    service.getPizzaById('invalid-id').subscribe((pizza) => {
      expect(pizza).toBeNull();
    });

    const req = httpMock.expectOne(`${API_URL}/invalid-id`);
    req.flush(mockResponse);
  });

  it('should handle error when fetching all pizzas', () => {
    service.getPizzas().subscribe(
      () => fail('should have failed'),
      (error) => {
        expect(error).toBeDefined();
      },
    );

    const req = httpMock.expectOne(API_URL);
    req.error(new ErrorEvent('network error'));
  });

  it('should handle error when fetching pizza by ID', () => {
    service.getPizzaById('p1').subscribe(
      () => fail('should have failed'),
      (error) => {
        expect(error).toBeDefined();
      },
    );

    const req = httpMock.expectOne(`${API_URL}/p1`);
    req.error(new ErrorEvent('network error'));
  });
});
