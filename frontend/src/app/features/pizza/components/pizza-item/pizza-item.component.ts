import { Component, input, output, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonImg,
  IonText,
  IonButton,
  IonIcon,
} from '@ionic/angular/standalone';
import { addOutline, removeOutline, settingsOutline } from 'ionicons/icons';
import { addIcons } from 'ionicons';

export interface Pizza {
  _id?: string;
  type: string;
  price: number;
  name: string;
  image: string;
  description: string;
  ingredients?: string[];
  toppings?: string[];
}

@Component({
  selector: 'app-pizza-item',
  standalone: true,
  imports: [
    CommonModule,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonImg,
    IonText,
    IonButton,
    IonIcon,
  ],
  templateUrl: './pizza-item.component.html',
  styleUrls: ['./pizza-item.component.css'],
})
export class PizzaItemComponent {
  // The single object input from your DB
  pizza = input.required<Pizza>();

  // Quantity is UI-state (usually from a Cart Store or local signal)
  quantity = input<number>(0);

  // Events to tell the Parent Page what happened
  updateQty = output<number>();
  customize = output<void>();

  // Logic to determine Veg/Non-Veg status
  isVeg = computed(() => this.pizza().type.toLowerCase() === 'veg');

  constructor() {
    // Register the icons so they show up
    addIcons({ addOutline, removeOutline, settingsOutline });
  }

  changeQty(diff: number) {
    const newQty = this.quantity() + diff;
    // Emit the new value (preventing negative numbers)
    this.updateQty.emit(newQty < 0 ? 0 : newQty);
  }
}
