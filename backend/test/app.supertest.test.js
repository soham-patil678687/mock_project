import request from "supertest";
import app from "../app.js";

describe("GET /", () => {
  it("returns 200 and expected payload", async () => {
    const response = await request(app).get("/");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: "test" });
  });
});
