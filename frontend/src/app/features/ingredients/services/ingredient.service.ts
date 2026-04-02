import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface Ingredient {
  _id?: string;
  name: string;
  price: number;
  image: string;
}

@Injectable({
  providedIn: 'root',
})
export class IngredientService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiBaseUrl}/ingredients`;

  getIngredients(): Observable<Ingredient[]> {
    return this.http
      .get<{ success?: boolean; data?: Ingredient[] }>(this.API_URL)
      .pipe(map((response) => response?.data ?? []));
  }
}
