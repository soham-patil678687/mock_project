import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { IonIcon, IonBadge } from '@ionic/angular/standalone';
import {
  homeOutline,
  restaurantOutline,
  leafOutline,
  cartOutline,
} from 'ionicons/icons';
import { addIcons } from 'ionicons';
import { PizzaStudioStore } from '../../../core/pizza-studio.store';

@Component({
  selector: 'app-nav-menu',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, IonIcon, IonBadge],
  templateUrl: './nav-menu.component.html',
  styleUrls: ['./nav-menu.component.css'],
})
export class NavMenuComponent {
  store = inject(PizzaStudioStore);

  constructor() {
    addIcons({ homeOutline, restaurantOutline, leafOutline, cartOutline });
  }
}
