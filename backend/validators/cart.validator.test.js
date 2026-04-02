import { describe, expect, it } from "@jest/globals";
import { CartItemSchema, cartIdSchema } from "./cart.validator.js";

describe("cart.validator", () => {
  describe("CartItemSchema", () => {
    it("accepts a valid cart payload", () => {
      const payload = {
        pizza: {
          id: "507f1f77bcf86cd799439011",
          name: "Margherita",
          price: 10,
          image: "margherita.jpg",
          description: "Classic",
          baseToppings: ["Cheese"],
        },
        extraToppings: [{ name: "Olives", price: 2, quantity: 1 }],
        quantity: 2,
      };

      const { error, value } = CartItemSchema.validate(payload);

      expect(error).toBeUndefined();
      expect(value.quantity).toBe(2);
      expect(value.extraToppings).toHaveLength(1);
    });

    it("applies defaults for optional fields", () => {
      const payload = {
        pizza: {
          id: "507f1f77bcf86cd799439011",
          name: "Veggie",
          price: 12,
          image: "veggie.jpg",
          description: "Fresh",
        },
      };

      const { error, value } = CartItemSchema.validate(payload);

      expect(error).toBeUndefined();
      expect(value.quantity).toBe(1);
      expect(value.extraToppings).toEqual([]);
      expect(value.pizza.baseToppings).toEqual([]);
    });

    it("rejects invalid pizza id format", () => {
      const payload = {
        pizza: {
          id: "not-a-valid-object-id",
          name: "Pepperoni",
          price: 14,
          image: "pepperoni.jpg",
          description: "Spicy",
        },
      };

      const { error } = CartItemSchema.validate(payload);

      expect(error).toBeDefined();
      expect(error.details[0].path.join(".")).toBe("pizza.id");
    });

    it("rejects negative quantity", () => {
      const payload = {
        pizza: {
          id: "507f1f77bcf86cd799439011",
          name: "BBQ",
          price: 15,
          image: "bbq.jpg",
          description: "Smoky",
        },
        quantity: -1,
      };

      const { error } = CartItemSchema.validate(payload);

      expect(error).toBeDefined();
      expect(error.details[0].path.join(".")).toBe("quantity");
    });

    it("rejects negative extra topping price", () => {
      const payload = {
        pizza: {
          id: "507f1f77bcf86cd799439011",
          name: "Paneer",
          price: 13,
          image: "paneer.jpg",
          description: "Loaded",
        },
        extraToppings: [{ name: "Corn", price: -1, quantity: 1 }],
      };

      const { error } = CartItemSchema.validate(payload);

      expect(error).toBeDefined();
      expect(error.details[0].path.join(".")).toBe("extraToppings.0.price");
    });
  });

  describe("cartIdSchema", () => {
    it("accepts a valid cart id", () => {
      const { error } = cartIdSchema.validate({
        id: "507f1f77bcf86cd799439011",
      });

      expect(error).toBeUndefined();
    });

    it("rejects invalid hex id with custom message", () => {
      const { error } = cartIdSchema.validate({
        id: "g07f1f77bcf86cd799439011",
      });

      expect(error).toBeDefined();
      expect(error.details[0].message).toBe(
        "The pizza ID must be a valid hex string",
      );
    });

    it("rejects missing id with custom message", () => {
      const { error } = cartIdSchema.validate({});

      expect(error).toBeDefined();
      expect(error.details[0].message).toBe("Pizza ID is required");
    });
  });
});
