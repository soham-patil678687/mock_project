import express from "express";
import cors from "cors";
import cartRouter from "./routes/cart.routes.js";
import pizzaRouter from "./routes/pizza.routes.js";
import ingredientsRouter from "./routes/ingredients.routes.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("images"));

app.use(
  cors({
    origin: ['http://localhost:5173', 'http://localhost:8100', 'http://localhost:4200'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

app.get("/", (req, res) => {
  res.status(200).send({ data: "test" });
});

app.use("/pizza", pizzaRouter);
app.use("/cart", cartRouter);
app.use("/ingredients", ingredientsRouter);

export default app;
