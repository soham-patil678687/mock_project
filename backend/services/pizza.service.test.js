import { describe, jest, expect, it, beforeEach } from "@jest/globals";

const mockPizzaModel = {
  find: jest.fn(),
  findById: jest.fn(),
};

jest.unstable_mockModule("../models/pizza.model.js", () => ({
  default: mockPizzaModel,
}));

const { default: pizzaService } = await import("./pizza.service.js");

describe("pizza service unit tests", () => {
  beforeEach(() => {
    jest.clearAllMocks(); // Reset the "Spy Camera" before every test
  });
  describe("getAllPizza", () => {
    it("should return a array containing all pizzas", async () => {
      const fakePizza = [{ name: "Margherita" }, { name: "Pepperoni" }];
      mockPizzaModel.find.mockResolvedValue(fakePizza);

      const res = await pizzaService.getAllPizzas();

      expect(res).toEqual(fakePizza);
      expect(mockPizzaModel.find).toHaveBeenCalledTimes(1);
    });

    it('should throw "Failed to fetch pizzas" if DB crashes', async () => {
      // SET THE SCRIPT: Tell the mock to "explode"
      mockPizzaModel.find.mockRejectedValue(new Error("Internal DB Error"));

      await expect(pizzaService.getAllPizzas()).rejects.toThrow(
        "Failed to fetch pizzas",
      );
    });
  });
  describe("getPizzaById", () => {
    it("return a pizza object with the given id", async () => {
      const fakePizza = { _id: "123", name: "Veggie" };
      mockPizzaModel.findById.mockResolvedValue(fakePizza);

      const res = await pizzaService.getPizzaById("123");
      expect(mockPizzaModel.findById).toHaveBeenCalledWith("123");
      expect(res).toEqual(fakePizza);
    });

    it("should throw 404 error if pizza is not found", async () => {
      mockPizzaModel.findById.mockResolvedValue(null);

      try {
        await pizzaService.getPizzaById("999");
      } catch (error) {
        expect(error.message).toBe("Pizza with ID 999 not found");
        expect(error.statusCode).toBe(404);
      }
    });
  });
});
