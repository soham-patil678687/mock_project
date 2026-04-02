import { describe, jest, expect, it, beforeEach } from "@jest/globals";

const mockPizzaService = {
  getAllPizzas: jest.fn(),
  getPizzaById: jest.fn(),
};

jest.unstable_mockModule("../services/pizza.service.js", () => ({
  default: mockPizzaService,
}));

const { default: pizzaController } = await import("./pizza.controller.js");

describe("Pizza Controller", () => {
  let req, res;

  beforeEach(() => {
    jest.clearAllMocks();
    req = {};
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

  describe("getAllPizzas", () => {
    it("returns 200 with pizzas array", async () => {
      const fakePizzas = [
        { _id: "1", name: "Margherita" },
        { _id: "2", name: "Pepperoni" },
      ];
      mockPizzaService.getAllPizzas.mockResolvedValue(fakePizzas);

      await pizzaController.getAllPizzas(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: fakePizzas,
      });
    });

    it("returns 500 when service fails", async () => {
      mockPizzaService.getAllPizzas.mockRejectedValue(
        new Error("Failed to fetch pizzas"),
      );

      await pizzaController.getAllPizzas(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Failed to fetch pizzas",
      });
    });
  });

  describe("getPizzaById", () => {
    it("returns 200 with pizza object", async () => {
      req.params = { id: "pizza123" };
      const fakePizza = { _id: "pizza123", name: "Veggie" };
      mockPizzaService.getPizzaById.mockResolvedValue(fakePizza);

      await pizzaController.getPizzaById(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: fakePizza,
      });
    });

    it("returns 404 when pizza not found", async () => {
      req.params = { id: "missing" };
      const notFoundError = new Error("Pizza with ID missing not found");
      notFoundError.statusCode = 404;
      mockPizzaService.getPizzaById.mockRejectedValue(notFoundError);

      await pizzaController.getPizzaById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Pizza with ID missing not found",
      });
    });

    it("returns 500 when service error has no statusCode", async () => {
      req.params = { id: "pizza123" };
      mockPizzaService.getPizzaById.mockRejectedValue(
        new Error("Database error"),
      );

      await pizzaController.getPizzaById(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Database error",
      });
    });
  });
});
