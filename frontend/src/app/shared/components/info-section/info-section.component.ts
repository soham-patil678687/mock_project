import { Component, input } from '@angular/core';
import {
  IonCard,
  IonCardContent,
  IonCardTitle,
  IonGrid, // Add this
  IonRow, // Add this
  IonCol, // Add this
  IonImg, // Add this
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-info-section',
  standalone: true,
  imports: [
    IonCard,
    IonCardContent,
    IonCardTitle,
    IonGrid,
    IonRow,
    IonCol,
    IonImg,
  ],
  templateUrl: './info-section.component.html',
  styleUrls: ['./info-section.component.css'],
})
export class InfoSectionComponent {
  title = input.required<string>();
  description = input<string>();
  imageUrl = input<string>();
  imagePosition = input<'left' | 'right'>('left');
}
