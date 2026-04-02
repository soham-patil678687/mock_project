import Cart from "../models/cart.model.js";

const getAllCartItems = async () => {
  try {
    return await Cart.find();
  } catch (err) {
    throw new Error("Error fetching cart items");
  }
};

const addToCart = async (cartItemData) => {
  try {
    const { cartItemId, pizza, quantity, extraToppings = [] } = cartItemData;

    const safePrice = Number(pizza?.price) || 0;
    const parsedQuantity = Number(quantity);
    const safeQuantity = Number.isFinite(parsedQuantity)
      ? Math.max(0, parsedQuantity)
      : 1;

    // For explicit cart item updates, quantity 0 means direct delete by _id.
    if (cartItemId && safeQuantity === 0) {
      const deletedById = await Cart.findByIdAndDelete(cartItemId);
      if (!deletedById) {
        const notFoundError = new Error("Item not found");
        notFoundError.statusCode = 404;
        throw notFoundError;
      }
      return deletedById;
    }

    // Canonicalize extras so matching is stable regardless of UI ordering.
    const normalizedExtras = extraToppings
      .map((topping) => ({
        name: String(topping?.name || "").trim(),
        price: Number(topping?.price) || 0,
        quantity: Math.max(0, Number(topping?.quantity) || 0),
      }))
      .filter((topping) => topping.name && topping.quantity > 0)
      .sort((a, b) => {
        if (a.name !== b.name) {
          return a.name.localeCompare(b.name);
        }
        if (a.price !== b.price) {
          return a.price - b.price;
        }
        return a.quantity - b.quantity;
      });

    const extrasTotal = normalizedExtras.reduce(
      (sum, topping) => sum + topping.price * topping.quantity,
      0,
    );

    // Final total for the line item.
    const calculatedTotal = (safePrice + extrasTotal) * safeQuantity;

    const normalizedBaseToppings = (pizza?.baseToppings || [])
      .map((name) => String(name).trim())
      .filter(Boolean);

    const itemSetPayload = {
      quantity: safeQuantity,
      totalPrice: calculatedTotal,
      extraToppings: normalizedExtras,
      "pizza.id": pizza.id,
      "pizza.name": pizza.name,
      "pizza.price": safePrice,
      "pizza.image": pizza.image,
      "pizza.description": pizza.description,
      "pizza.baseToppings": normalizedBaseToppings,
    };

    if (cartItemId) {
      const updatedById = await Cart.findByIdAndUpdate(
        cartItemId,
        { $set: itemSetPayload },
        {
          new: true,
          runValidators: true,
        },
      );

      if (!updatedById) {
        const notFoundError = new Error("Item not found");
        notFoundError.statusCode = 404;
        throw notFoundError;
      }

      return updatedById;
    }

    // Match exact same configuration so each customization has its own line.
    const matchQuery = {
      "pizza.id": pizza.id,
      "pizza.name": pizza.name,
      "pizza.price": safePrice,
      "pizza.image": pizza.image,
      "pizza.description": pizza.description,
      "pizza.baseToppings": normalizedBaseToppings,
      extraToppings: normalizedExtras,
    };

    // Decrement flow: quantity 0 means remove the matching cart line.
    if (safeQuantity === 0) {
      const deletedItem = await Cart.findOneAndDelete(matchQuery);
      if (!deletedItem) {
        const notFoundError = new Error("Item not found");
        notFoundError.statusCode = 404;
        throw notFoundError;
      }

      return deletedItem;
    }

    const updatedItem = await Cart.findOneAndUpdate(
      matchQuery,
      {
        $set: itemSetPayload,
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
      },
    );

    return updatedItem;
  } catch (err) {
    console.error("Mongoose Error:", err);
    if (err.statusCode) {
      throw err;
    }
    throw new Error("Failed to sync cart item");
  }
};

const deleteFromCart = async (id) => {
  try {
    // Note: 'id' here is the _id of the Cart Document
    const deleted = await Cart.findByIdAndDelete(id);
    if (!deleted) {
      const notFoundError = new Error("Item not found");
      notFoundError.statusCode = 404;
      throw notFoundError;
    }
    return deleted;
  } catch (err) {
    if (err.statusCode) {
      throw err;
    }
    throw new Error("Database operation failed");
  }
};

export default {
  getAllCartItems,
  deleteFromCart,
  addToCart,
};
