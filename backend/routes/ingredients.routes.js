import express from "express";
import ingredientController from "../controllers/ingredient.controller.js";

const router = express.Router();

router.get("/", ingredientController.getAllIngredients);

export default router;
