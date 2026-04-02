import { describe, jest, expect, it, beforeEach } from "@jest/globals";

const mockCartService = {
  getAllCartItems: jest.fn(),
  addToCart: jest.fn(),
  deleteFromCart: jest.fn(),
};

jest.unstable_mockModule("../services/cart.service.js", () => ({
  default: mockCartService,
}));

const { default: cartController } = await import("./cart.controller.js");

describe("Cart Controller", () => {
  let req, res;

  beforeEach(() => {
    jest.clearAllMocks();
    req = { body: {}, params: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

  describe("getAllCartItems", () => {
    it("returns 200 with cart items", async () => {
      const fakeItems = [
        { _id: "item1", pizza: { name: "Margherita" }, quantity: 2 },
      ];
      mockCartService.getAllCartItems.mockResolvedValue(fakeItems);

      await cartController.getAllCartItems(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: fakeItems,
      });
    });

    it("returns 500 on service error", async () => {
      mockCartService.getAllCartItems.mockRejectedValue(
        new Error("Error fetching cart items"),
      );

      await cartController.getAllCartItems(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Error fetching cart items",
      });
    });
  });

  describe("addCartItem", () => {
    it("returns 200 with added item", async () => {
      req.body = { pizza: { id: "p1", name: "Veggie" }, quantity: 1 };
      const savedItem = { _id: "item123", ...req.body };
      mockCartService.addToCart.mockResolvedValue(savedItem);

      await cartController.addCartItem(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: savedItem,
      });
    });

    it("returns 404 when item not found", async () => {
      req.body = { cartItemId: "missing", quantity: 0 };
      const notFoundError = new Error("Item not found");
      notFoundError.statusCode = 404;
      mockCartService.addToCart.mockRejectedValue(notFoundError);

      await cartController.addCartItem(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Item not found",
      });
    });

    it("returns 500 on service error without statusCode", async () => {
      req.body = { pizza: { id: "p1" } };
      mockCartService.addToCart.mockRejectedValue(
        new Error("Failed to sync cart item"),
      );

      await cartController.addCartItem(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Failed to sync cart item",
      });
    });
  });

  describe("deleteCartItem", () => {
    it("returns 200 with success message", async () => {
      req.params = { id: "item123" };
      mockCartService.deleteFromCart.mockResolvedValue({ _id: "item123" });

      await cartController.deleteCartItem(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Item removed",
      });
    });

    it("returns 404 when item not found", async () => {
      req.params = { id: "missing" };
      const notFoundError = new Error("Item not found");
      notFoundError.statusCode = 404;
      mockCartService.deleteFromCart.mockRejectedValue(notFoundError);

      await cartController.deleteCartItem(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Item not found",
      });
    });

    it("returns 500 on service error without statusCode", async () => {
      req.params = { id: "item123" };
      mockCartService.deleteFromCart.mockRejectedValue(
        new Error("Database operation failed"),
      );

      await cartController.deleteCartItem(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Database operation failed",
      });
    });
  });
});
