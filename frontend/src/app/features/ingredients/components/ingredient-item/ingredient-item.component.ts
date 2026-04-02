import { Component, input, output } from '@angular/core';
import {
  IonButton,
  IonCol,
  IonGrid,
  IonImg,
  IonRow,
} from '@ionic/angular/standalone';
@Component({
  selector: 'app-ingredient-item',
  standalone: true,
  templateUrl: './ingredient-item.component.html',
  styleUrls: ['./ingredient-item.component.css'],
  imports: [IonGrid, IonRow, IonCol, IonImg, IonButton],
})
export class IngredientItemComponent {
  name = input.required<string>();
  imageUrl = input<string>(
    'https://ionicframework.com/docs/img/demos/card-media.png',
  );
  price = input<number>(0);

  quantity = input<number>(0);
  quantityChange = output<number>();

  increment() {
    this.quantityChange.emit(this.quantity() + 1);
  }

  decrement() {
    this.quantityChange.emit(this.quantity() > 0 ? this.quantity() - 1 : 0);
  }

  remove() {
    this.quantityChange.emit(0);
  }
}
