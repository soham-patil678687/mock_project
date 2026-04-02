import { Router } from "express";
import cartController from "../controllers/cart.controller.js";
import validatorMiddleware from "../middlewares/validator.middleware.js";
import { cartIdSchema, CartItemSchema } from "../validators/cart.validator.js";

const cartRouter = Router();

cartRouter.get("/", cartController.getAllCartItems);
cartRouter.post(
  "/",
  validatorMiddleware.validateBody(CartItemSchema),
  cartController.addCartItem,
);
cartRouter.delete(
  "/:id",
  validatorMiddleware.validateParams(cartIdSchema),
  cartController.deleteCartItem,
);

export default cartRouter;
