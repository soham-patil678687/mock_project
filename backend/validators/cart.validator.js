import Joi from "joi";

// 1. Define the Nested Pizza DTO
const pizzaDetailSchema = Joi.object({
  id: Joi.string().hex().length(24).required(), // Validates MongoDB ObjectId format
  name: Joi.string().required(),
  price: Joi.number().positive().required(),
  image: Joi.string().required(),
  description: Joi.string().required(),
  baseToppings: Joi.array().items(Joi.string()).default([]),
});

// 2. Define the Extra Toppings DTO
const extraToppingSchema = Joi.object({
  name: Joi.string().required(),
  price: Joi.number().min(0).required(),
  quantity: Joi.number().integer().min(0).default(1),
});

// 3. The Main Cart Item DTO
export const CartItemSchema = Joi.object({
  cartItemId: Joi.string().hex().length(24).optional(),
  pizza: pizzaDetailSchema.required(),
  extraToppings: Joi.array().items(extraToppingSchema).default([]),
  quantity: Joi.number().integer().min(0).default(1),
  totalPrice: Joi.number().min(0).optional(),
});

export const cartIdSchema = Joi.object({
  id: Joi.string().hex().length(24).required().messages({
    "string.hex": "The pizza ID must be a valid hex string",
    "string.length": "The pizza ID must be exactly 24 characters long",
    "any.required": "Pizza ID is required",
  }),
});

export default { CartItemSchema, cartIdSchema };
