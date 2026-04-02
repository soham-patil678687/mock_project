import Pizza from "../models/pizza.model.js";

const getAllPizzas = async () => {
  try {
    const allPizzas = await Pizza.find();
    return allPizzas;
  } catch (err) {
    throw new Error("Failed to fetch pizzas");
  }
};

const getPizzaById = async (id) => {
  try {
    const pizza = await Pizza.findById(id);
    if (!pizza) {
      const error = new Error(`Pizza with ID ${id} not found`);
      error.statusCode = 404;
      throw error;
    } else {
      return pizza;
    }
  } catch (err) {
    if (err.statusCode) throw err;
    else {
      throw new Error("Database operation failed");
    }
  }
};

export default {
  getAllPizzas,
  getPizzaById,
};
