import { Component, OnInit, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonButton,
  IonIcon,
  IonSpinner,
  NavController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { chevronBackOutline, alertCircleOutline } from 'ionicons/icons';

import { Pizza } from '../../models/pizza.model';
import { PizzaItemComponent } from '../../components/pizza-item/pizza-item.component';
import { PizzaStudioStore } from '../../../../core/pizza-studio.store';

@Component({
  selector: 'app-pizza-menu',
  templateUrl: './pizza-menu.page.html',
  styleUrls: ['./pizza-menu.page.css'],
  standalone: true,
  imports: [
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonButton,
    IonIcon,
    IonSpinner,
    CommonModule,
    FormsModule,
    PizzaItemComponent,
  ],
})
export class PizzaMenuPage implements OnInit {
  private store = inject(PizzaStudioStore);
  private navController = inject(NavController);

  allPizza = this.store.pizzas;
  isLoading = this.store.isLoading;
  hasError = computed(() => !!this.store.error());

  constructor() {
    addIcons({ chevronBackOutline, alertCircleOutline });
  }

  ngOnInit() {
    void this.store.loadInitialData();
  }

  goBack() {
    this.navController.back();
  }

  quantityFor(pizza: Pizza): number {
    const id = pizza?._id;
    return id ? this.store.cartMetadata().totalQtyMap[id] || 0 : 0;
  }

  onQtyChange(nextQty: number, pizza: Pizza) {
    void this.store.updateBasePizzaQty(pizza, nextQty);
  }

  onCustomize(pizza: Pizza) {
    if (pizza?._id) {
      this.navController.navigateForward(`/customize/${pizza._id}`);
    }
  }
}
