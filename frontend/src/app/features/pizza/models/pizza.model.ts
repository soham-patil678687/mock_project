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
