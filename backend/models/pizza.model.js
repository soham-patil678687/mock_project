import mongoose, { Schema } from "mongoose";

const pizzaSchema = new Schema({
  type: { type: String, required: true },
  price: { type: Number, required: true },
  name: { type: String, required: true, unique: true },
  image: { type: String, required: true },
  description: { type: String, required: true },
  ingredients: { type: [String] },
  toppings: { type: [String] },
});

const Pizza = mongoose.model("Pizza", pizzaSchema);

export default Pizza;
