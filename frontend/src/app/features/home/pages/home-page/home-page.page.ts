import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent } from '@ionic/angular/standalone';
import { InfoSectionComponent } from '../../../../shared/components/info-section/info-section.component';

@Component({
  selector: 'app-home-page',
  templateUrl: './home-page.page.html',
  styleUrls: ['./home-page.page.css'],
  standalone: true,
  imports: [IonContent, CommonModule, FormsModule, InfoSectionComponent],
})
export class HomePagePage implements OnInit {
  storyText =
    "We believe in the power of a good excuse. Our 'Best Excuse Awards' proved that fans will do anything—from interrupting stage performances to getting disqualified from football matches—just to get a bite of our Fresh Pan Pizza. Soft, cheesy, crunchy, and buttery, it’s officially the tastiest pan pizza ever.";
  sections = [
    {
      title: 'Ingredients',
      description:
        'We are ruthless about goodness. We have no qualms about tearing up a day-old lettuce leaf fresh from the farm or steaming a baby carrot. Chop. Cut. Chop. Chop. Steam. Steam. Stir. Stir. While the ingredients are still young and fresh, that is our motto. Fresh ingredients make the kitchen a better place, and that is what makes our pizzas taste so good.',
      imageUrl: 'assets/images/story.jpg',
      imagePosition: 'left' as const,
    },
    {
      title: 'Our Chefs',
      description:
        'Our chefs make sauces sing and salads dance. With their skill, knowledge, and passion, they create magic in the kitchen. From stirring spoons to blending flavors, they make goodness so good that it does not know what to do with itself. Luckily, they send that goodness straight to you.',
      imageUrl: 'assets/images/chefs.jpg',
      imagePosition: 'right' as const,
    },
    {
      title: '45 Min Delivery',
      description:
        'We promise fast service with a 45-minute delivery time. Our commitment ensures that your pizza reaches you hot, fresh, and delicious, right when you are craving it the most.',
      imageUrl: 'assets/images/pizza.jpeg',
      imagePosition: 'left' as const,
    },
  ];

  constructor() {}

  ngOnInit() {}
}
