import express from "express";
import pizzaController from "../controllers/pizza.controller.js";
import validatorMiddleware from "../middlewares/validator.middleware.js";
import { pizzaIdSchema } from "../validators/pizza.validator.js";

const pizzaRouter = express.Router();

pizzaRouter.get("/", pizzaController.getAllPizzas);

pizzaRouter.get(
  "/:id",
  validatorMiddleware.validateParams(pizzaIdSchema),
  pizzaController.getPizzaById,
);

export default pizzaRouter;
