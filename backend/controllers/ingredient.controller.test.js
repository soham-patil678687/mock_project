import { describe, jest, expect, it, beforeEach } from "@jest/globals";

const mockIngredientService = {
  getAllIngredients: jest.fn(),
};

jest.unstable_mockModule("../services/ingredient.service.js", () => ({
  default: mockIngredientService,
}));

const { default: ingredientController } =
  await import("./ingredient.controller.js");

describe("Ingredient Controller", () => {
  let req, res;

  beforeEach(() => {
    jest.clearAllMocks();
    req = {};
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

  describe("getAllIngredients", () => {
    it("returns 200 with ingredients array", async () => {
      const fakeIngredients = [
        { _id: "1", name: "Cheese" },
        { _id: "2", name: "Olives" },
      ];
      mockIngredientService.getAllIngredients.mockResolvedValue(
        fakeIngredients,
      );

      await ingredientController.getAllIngredients(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: fakeIngredients,
      });
    });

    it("returns 500 when service fails", async () => {
      mockIngredientService.getAllIngredients.mockRejectedValue(
        new Error("Unable to fetch ingredients"),
      );

      await ingredientController.getAllIngredients(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Unable to fetch ingredients",
      });
    });
  });
});
