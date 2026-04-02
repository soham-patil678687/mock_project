import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { IngredientService, Ingredient } from './ingredient.service';

describe('IngredientService', () => {
  let service: IngredientService;
  let httpMock: HttpTestingController;
  const API_URL = 'http://localhost:3000/ingredients';

  const mockIngredients: Ingredient[] = [
    { _id: 'i1', name: 'Cheese', price: 2, image: 'cheese.jpg' },
    { _id: 'i2', name: 'Pepperoni', price: 3, image: 'pepperoni.jpg' },
    { _id: 'i3', name: 'Mushroom', price: 1.5, image: 'mushroom.jpg' },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [IngredientService],
    });

    service = TestBed.inject(IngredientService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch all ingredients', () => {
    const mockResponse = { success: true, data: mockIngredients };

    service.getIngredients().subscribe((ingredients) => {
      expect(ingredients.length).toBe(3);
      expect(ingredients[0].name).toBe('Cheese');
      expect(ingredients[1].name).toBe('Pepperoni');
      expect(ingredients[2].price).toBe(1.5);
    });

    const req = httpMock.expectOne(API_URL);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should return empty array when no ingredients found', () => {
    const mockResponse = { success: true, data: undefined };

    service.getIngredients().subscribe((ingredients) => {
      expect(ingredients).toEqual([]);
    });

    const req = httpMock.expectOne(API_URL);
    req.flush(mockResponse);
  });

  it('should map ingredient response data correctly', () => {
    const mockResponse = { success: true, data: [mockIngredients[0]] };

    service.getIngredients().subscribe((ingredients) => {
      expect(ingredients[0]._id).toBe('i1');
      expect(ingredients[0].name).toBe('Cheese');
      expect(ingredients[0].price).toBe(2);
      expect(ingredients[0].image).toBe('cheese.jpg');
    });

    const req = httpMock.expectOne(API_URL);
    req.flush(mockResponse);
  });

  it('should handle error when fetching ingredients', () => {
    service.getIngredients().subscribe(
      () => fail('should have failed'),
      (error) => {
        expect(error).toBeDefined();
      },
    );

    const req = httpMock.expectOne(API_URL);
    req.error(new ErrorEvent('network error'));
  });
});
