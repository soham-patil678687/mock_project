import Joi from "joi";

// This is the DTO for the URL Parameter (:id)
export const pizzaIdSchema = Joi.object({
  id: Joi.string().hex().length(24).required().messages({
    "string.hex": "The pizza ID must be a valid hex string",
    "string.length": "The pizza ID must be exactly 24 characters long",
    "any.required": "Pizza ID is required",
  }),
});
