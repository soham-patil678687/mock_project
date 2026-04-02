import { describe, jest, expect, it, beforeEach } from "@jest/globals";

const mockIngredientModel = {
  find: jest.fn(),
};

jest.unstable_mockModule("../models/ingredient.model.js", () => ({
  default: mockIngredientModel,
}));

const { default: ingredientService } = await import("./ingredient.service.js");

describe("Ingredient Service", () => {
  describe("getAllIngredients", () => {
    it("should fetch all ingredients in the db", async () => {
      const fakeIngredients = [{ name: "peperoni" }];
      mockIngredientModel.find.mockResolvedValue(fakeIngredients);

      const res = await ingredientService.getAllIngredients();

      expect(res).toEqual(fakeIngredients);
      expect(mockIngredientModel.find).toHaveBeenCalledTimes(1);
    });
  });
});
