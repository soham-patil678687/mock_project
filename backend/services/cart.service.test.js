import { describe, jest, expect, it, beforeEach } from "@jest/globals";

const mockCartModel = {
  find: jest.fn(),
  findByIdAndDelete: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  findOneAndDelete: jest.fn(),
  findOneAndUpdate: jest.fn(),
};

jest.unstable_mockModule("../models/cart.model.js", () => ({
  default: mockCartModel,
}));

const { default: cartService } = await import("./cart.service.js");

describe("Cart Service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("addToCart - Math & Normalization", () => {
    it("should calculate the correct total price with extra toppings", async () => {
      const payload = {
        pizza: { id: "p1", name: "Veggie", price: 10 },
        quantity: 2,
        extraToppings: [
          { name: "Cheese", price: 2, quantity: 1 }, // 2
          { name: "Olives", price: 1, quantity: 2 }, // 2
        ],
      };

      mockCartModel.findOneAndUpdate.mockResolvedValue({ totalPrice: 28 });

      const result = await cartService.addToCart(payload);

      // Verify the math sent to MongoDB was 28
      const callArgs = mockCartModel.findOneAndUpdate.mock.calls[0][1].$set;
      expect(callArgs.totalPrice).toBe(28);
      expect(result.totalPrice).toBe(28);
    });
  });

  describe("addToCart - Quantity Zero Logic", () => {
    it("should delete the item if quantity is 0 and cartItemId is provided", async () => {
      const payload = {
        cartItemId: "item123",
        quantity: 0,
        pizza: { id: "p1", name: "Veggie", price: 10 },
      };
      mockCartModel.findByIdAndDelete.mockResolvedValue({ _id: "item123" });

      await cartService.addToCart(payload);

      expect(mockCartModel.findByIdAndDelete).toHaveBeenCalledWith("item123");
    });

    it("should throw 404 if trying to delete a non-existent item via quantity 0", async () => {
      mockCartModel.findOneAndDelete.mockResolvedValue(null);

      await expect(
        cartService.addToCart({ pizza: { id: "1" }, quantity: 0 }),
      ).rejects.toThrow("Item not found");
    });
  });

  describe("deleteFromCart", () => {
    it("should throw a 404 error if the ID is missing in DB", async () => {
      mockCartModel.findByIdAndDelete.mockResolvedValue(null);

      try {
        await cartService.deleteFromCart("fake-id");
      } catch (err) {
        expect(err.statusCode).toBe(404);
        expect(err.message).toBe("Item not found");
      }
    });
  });
});
