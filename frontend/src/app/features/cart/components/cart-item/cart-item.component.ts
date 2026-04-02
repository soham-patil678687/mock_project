import { Component, input, output, computed } from '@angular/core';
import {
  IonGrid,
  IonRow,
  IonCol,
  IonImg,
  IonText,
  IonButton,
  IonIcon,
} from '@ionic/angular/standalone';
import { trashOutline, addOutline, removeOutline } from 'ionicons/icons';
import { addIcons } from 'ionicons';

@Component({
  selector: 'app-cart-item',
  standalone: true,
  imports: [IonGrid, IonRow, IonCol, IonImg, IonText, IonButton, IonIcon],
  templateUrl: './cart-item.component.html',
  styleUrls: ['./cart-item.component.css'],
})

// ... imports
export class CartItemComponent {
  // Inputs: Data coming DOWN from the service/page
  imageUrl = input.required<string>();
  pizzaName = input.required<string>();
  baseToppings = input<string[]>([]);
  extraToppings = input<string[]>([]);
  unitPrice = input.required<number>();
  quantity = input.required<number>(); // The page passes this from the service

  // Outputs: Events going UP to the page
  updateQty = output<number>(); // Emits the new number (e.g., 2 or 4)
  removeItem = output<void>(); // Emits when trash is clicked

  // Automated Math (Local UI only)
  totalItemPrice = computed(() => this.unitPrice() * this.quantity());

  constructor() {
    addIcons({ trashOutline, addOutline, removeOutline });
  }

  // This is the ONLY logic the component needs
  changeQty(adjustment: number) {
    const newQty = this.quantity() + adjustment;
    if (newQty > 0) {
      this.updateQty.emit(newQty);
    } else {
      // If user clicks minus when qty is 1, treat it as a remove
      this.removeItem.emit();
    }
  }
}
