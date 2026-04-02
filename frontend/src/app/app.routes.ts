import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home-page',
    pathMatch: 'full',
  },
  {
    path: 'menu',
    redirectTo: 'pizza-menu',
    pathMatch: 'full',
  },
  {
    path: 'home',
    redirectTo: 'home-page',
    pathMatch: 'full',
  },
  {
    path: 'build',
    redirectTo: 'customize',
    pathMatch: 'full',
  },
  {
    path: 'cart',
    redirectTo: 'cart-page',
    pathMatch: 'full',
  },
  {
    path: 'pizza-menu',
    loadComponent: () =>
      import('./features/pizza/pages/pizza-menu/pizza-menu.page').then(
        (m) => m.PizzaMenuPage,
      ),
  },
  {
    path: 'home-page',
    loadComponent: () =>
      import('./features/home/pages/home-page/home-page.page').then(
        (m) => m.HomePagePage,
      ),
  },
  {
    path: 'customize',
    loadComponent: () =>
      import('./features/ingredients/pages/customize-pizza/customize-pizza.page').then(
        (m) => m.CustomizePizzaPage,
      ),
  },
  {
    path: 'customize/:id',
    loadComponent: () =>
      import('./features/ingredients/pages/customize-pizza/customize-pizza.page').then(
        (m) => m.CustomizePizzaPage,
      ),
  },
  {
    path: 'customize-pizza',
    redirectTo: 'customize',
    pathMatch: 'full',
  },
  {
    path: 'customize-pizza/:id',
    redirectTo: 'customize/:id',
    pathMatch: 'full',
  },
  {
    path: 'cart-page',
    loadComponent: () =>
      import('./features/cart/pages/cart-page/cart-page.page').then(
        (m) => m.CartPagePage,
      ),
  },
];
