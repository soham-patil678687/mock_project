import dotenv from "dotenv";
import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import Pizza from "../models/pizza.model.js";
import Ingredient from "../models/ingredient.model.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });

const pizzasData = JSON.parse(
  fs.readFileSync(path.join(__dirname, "./data/pizzas.json"), "utf-8"),
);
const ingredientsData = JSON.parse(
  fs.readFileSync(path.join(__dirname, "./data/ingredients.json"), "utf-8"),
);

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✓ Connected to MongoDB");

    // Clear existing data (optional - comment out if you want to keep existing data)
    await Pizza.deleteMany({});
    await Ingredient.deleteMany({});
    console.log("✓ Cleared existing data");

    // Seed Pizzas
    const createdPizzas = await Pizza.insertMany(pizzasData);
    console.log(
      `✓ Successfully added ${createdPizzas.length} pizzas to database`,
    );

    // Seed Ingredients
    const createdIngredients = await Ingredient.insertMany(ingredientsData);
    console.log(
      `✓ Successfully added ${createdIngredients.length} ingredients to database`,
    );

    console.log("\n✓ Database seeding completed successfully!");

    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log("✓ Disconnected from MongoDB");

    process.exit(0);
  } catch (error) {
    console.error("✗ Error seeding database:", error.message);
    process.exit(1);
  }
};

seedDatabase();
