import mongoose, { Schema } from "mongoose";

const cartItemSchema = new Schema(
  {
    pizza: {
      id: { type: Schema.Types.ObjectId, ref: "Pizza", required: true },
      name: { type: String, required: true },
      price: { type: Number, required: true },
      image: { type: String, required: true },
      description: { type: String, required: true },
      baseToppings: [{ type: String }],
    },
    extraToppings: [
      {
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true, default: 1 },
      },
    ],
    quantity: { type: Number, required: true, default: 1 },
    totalPrice: { type: Number, required: true },
  },
  { timestamps: true },
);

const Cart = mongoose.model("Cart", cartItemSchema);

export default Cart;
