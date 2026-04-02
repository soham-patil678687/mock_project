import Ingredient from "../models/ingredient.model.js";

const getAllIngredients = async () => {
  try {
    const allIngredients = await Ingredient.find();
    return allIngredients;
  } catch (err) {
    throw new Error("Unable to fetch ingredients");
  }
};

export default { getAllIngredients };
