import { Component, inject } from '@angular/core';
import { isPlatform } from '@ionic/angular';
import {
  IonApp,
  IonContent,
  IonHeader,
  IonToolbar,
  IonFooter,
  IonRouterOutlet,
} from '@ionic/angular/standalone';
import { NavMenuComponent } from './shared/components/nav-menu/nav-menu.component';
import { PizzaStudioStore } from './core/pizza-studio.store';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  standalone: true,
  imports: [
    IonApp,
    IonContent,
    IonHeader,
    IonToolbar,
    IonFooter,
    IonRouterOutlet,
    NavMenuComponent,
  ],
})
export class AppComponent {
  private store = inject(PizzaStudioStore);

  readonly useBottomNav =
    isPlatform('ios') ||
    isPlatform('android') ||
    (isPlatform('mobile') && !isPlatform('desktop'));

  constructor() {
    void this.store.loadInitialData();
  }
}
