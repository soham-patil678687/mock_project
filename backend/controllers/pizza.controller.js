import pizzaService from "../services/pizza.service.js";

const getAllPizzas = async (req, res) => {
  try {
    const pizzas = await pizzaService.getAllPizzas();
    res.status(200).json({
      success: true,
      data: pizzas,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message || "Failed to fetch pizzas",
    });
  }
};

const getPizzaById = async (req, res) => {
  try {
    const { id } = req.params;
    const pizza = await pizzaService.getPizzaById(id);

    res.status(200).json({
      success: true,
      data: pizza,
    });
  } catch (err) {
    const status = err.statusCode || 500; // use custom code if present
    res.status(status).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
};

export default {
  getAllPizzas,
  getPizzaById,
};
