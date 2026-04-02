import { describe, expect, it } from "@jest/globals";
import { pizzaIdSchema } from "./pizza.validator.js";

describe("pizza.validator", () => {
  it("accepts a valid pizza id", () => {
    const { error } = pizzaIdSchema.validate({
      id: "507f1f77bcf86cd799439011",
    });

    expect(error).toBeUndefined();
  });

  it("rejects non-hex id with custom message", () => {
    const { error } = pizzaIdSchema.validate({
      id: "g07f1f77bcf86cd799439011",
    });

    expect(error).toBeDefined();
    expect(error.details[0].message).toBe(
      "The pizza ID must be a valid hex string",
    );
  });

  it("rejects short id with custom message", () => {
    const { error } = pizzaIdSchema.validate({
      id: "507f1f77bcf86cd79943901",
    });

    expect(error).toBeDefined();
    expect(error.details[0].message).toBe(
      "The pizza ID must be exactly 24 characters long",
    );
  });

  it("rejects missing id with custom message", () => {
    const { error } = pizzaIdSchema.validate({});

    expect(error).toBeDefined();
    expect(error.details[0].message).toBe("Pizza ID is required");
  });
});
