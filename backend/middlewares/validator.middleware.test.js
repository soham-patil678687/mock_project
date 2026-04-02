import { describe, jest, expect, it, beforeEach } from "@jest/globals";
import Joi from "joi";
import validatorMiddleware from "./validator.middleware.js";

describe("validator.middleware", () => {
  let req, res, next;

  beforeEach(() => {
    req = {};
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
  });

  describe("validateBody", () => {
    const testSchema = Joi.object({
      name: Joi.string().required(),
      age: Joi.number().min(0).required(),
    });

    it("calls next() when body is valid", () => {
      req.body = { name: "John", age: 25 };
      const middleware = validatorMiddleware.validateBody(testSchema);

      middleware(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
      expect(res.json).not.toHaveBeenCalled();
    });

    it("replaces req.body with validated value", () => {
      req.body = { name: "John", age: "25" };
      const middleware = validatorMiddleware.validateBody(testSchema);

      middleware(req, res, next);

      expect(req.body.age).toBe(25);
      expect(typeof req.body.age).toBe("number");
    });

    it("returns 400 with error message on validation failure", () => {
      req.body = { name: "John" }; // missing 'age'
      const middleware = validatorMiddleware.validateBody(testSchema);

      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: expect.any(String),
        }),
      );
      expect(next).not.toHaveBeenCalled();
    });

    it("includes custom error message from Joi", () => {
      const customSchema = Joi.object({
        email: Joi.string().email().required().messages({
          "string.email": "Must be a valid email address",
        }),
      });
      req.body = { email: "not-an-email" };
      const middleware = validatorMiddleware.validateBody(customSchema);

      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Must be a valid email address",
      });
    });
  });

  describe("validateParams", () => {
    const idSchema = Joi.object({
      id: Joi.string().hex().length(24).required(),
    });

    it("calls next() when params are valid", () => {
      req.params = { id: "507f1f77bcf86cd799439011" };
      const middleware = validatorMiddleware.validateParams(idSchema);

      middleware(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
      expect(res.json).not.toHaveBeenCalled();
    });

    it("returns 400 with 'Invalid ID format' on validation failure", () => {
      req.params = { id: "invalid-id" };
      const middleware = validatorMiddleware.validateParams(idSchema);

      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Invalid ID format",
      });
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when param is missing", () => {
      req.params = {};
      const middleware = validatorMiddleware.validateParams(idSchema);

      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Invalid ID format",
      });
    });

    it("does not modify req.params on valid input", () => {
      req.params = { id: "507f1f77bcf86cd799439011" };
      const middleware = validatorMiddleware.validateParams(idSchema);

      middleware(req, res, next);

      expect(req.params.id).toBe("507f1f77bcf86cd799439011");
    });
  });
});
