import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Pizza } from '../models/pizza.model';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PizzaService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiBaseUrl}/pizza`;

  getPizzas(): Observable<Pizza[]> {
    return this.http
      .get<{ success?: boolean; data?: Pizza[] }>(this.API_URL)
      .pipe(map((response) => response?.data ?? []));
  }

  getPizzaById(id: string): Observable<Pizza | null> {
    return this.http
      .get<{ success?: boolean; data?: Pizza }>(`${this.API_URL}/${id}`)
      .pipe(map((response) => response?.data ?? null));
  }
}
