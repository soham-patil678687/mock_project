import mongoose, { Schema } from "mongoose";

const ingredientSchema = new Schema({
  name: { type: String, required: true, unique: true },
  price: { type: Number, required: true },
  image: { type: String, required: true },
});

const Ingredient = mongoose.model("Ingredient", ingredientSchema);

export default Ingredient;
