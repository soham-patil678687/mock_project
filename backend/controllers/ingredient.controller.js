import ingredientService from "../services/ingredient.service.js";

// GET /ingredients
const getAllIngredients = async (req, res) => {
  try {
    const ingredients = await ingredientService.getAllIngredients();
    res.status(200).json({
      success: true,
      data: ingredients,
    });
  } catch (err) {
    const status = err.statusCode || 500;
    res.status(status).json({
      success: false,
      message: err.message || "Failed to fetch ingredients",
    });
  }
};

export default { getAllIngredients };
