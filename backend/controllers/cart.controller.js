import cartService from "../services/cart.service.js";

const getAllCartItems = async (req, res) => {
  try {
    const cartItems = await cartService.getAllCartItems();
    res.status(200).json({ success: true, data: cartItems });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const addCartItem = async (req, res) => {
  try {
    // This now handles both NEW items and QUANTITY updates
    const item = await cartService.addToCart(req.body);
    res.status(200).json({ success: true, data: item });
  } catch (err) {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({ success: false, message: err.message });
  }
};

const deleteCartItem = async (req, res) => {
  try {
    const { id } = req.params;
    await cartService.deleteFromCart(id);
    res.status(200).json({ success: true, message: "Item removed" });
  } catch (err) {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({ success: false, message: err.message });
  }
};

export default { getAllCartItems, addCartItem, deleteCartItem };
