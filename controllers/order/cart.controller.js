import CartModel from "../../models/order/card.model.js";

//Add to Cart
export const addToCart = async (req, res) => {
  try {
    const userId=req?.user?.id;
    if(!userId){
        return res.status(401).json({success:false,message:"userId not found"})
    }
    const {  plantId, size, potName, color, colorImg, sellingPrice, quantity } = req?.body  || {};

    if (!userId || !plantId || !size || !sellingPrice) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }


    // Find user's cart
    let cart = await CartModel.findOne({ userId });

    if (!cart) {
      cart = new CartModel({
        userId,
        items: [
          { plantId, size, potName, color, colorImg, sellingPrice, quantity: quantity || 1 },
   
        ],
      });
    } else {
      const existingItemIndex = cart.items.findIndex(
        (item) =>
          item?.plantId.toString() === plantId &&
          item?.size === size &&
          item?.potName === potName &&
          item?.color === color
      );

      if (existingItemIndex > -1) {
        cart.items[existingItemIndex].quantity += quantity || 1;
      } else {
        cart.items.push({ plantId, size, potName, color, colorImg, sellingPrice, quantity: quantity || 1 });
      }
    }

    // Recalculate total
    cart.totalAmount = cart?.items?.reduce(
      (total, item) => total + item.sellingPrice * item.quantity,
      0
    );

    await cart.save();

    return res.status(200).json({ success: true, message: "Item added to cart", cart });
  } catch (error) {
    console.error("Error adding to cart:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

//Delete from Cart
export const deleteFromCart = async (req, res) => {
  try {
    const { userId, plantId, size, potName, color } = req?.body || {};

    if (!userId || !plantId || !size) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    let cart = await CartModel.findOne({ userId });
    if (!cart) {
      return res.status(401).json({ success: false, message: "Cart not found" });
    }

    // Filter out the item to delete
    cart.items = cart.items.filter(
      (item) =>
        !(
          item.plantId.toString() === plantId &&
          item.size === size &&
          item.potName === potName &&
          item.color === color
        )
    );

    // Recalculate total
    cart.totalAmount = cart.items.reduce(
      (total, item) => total + item.sellingPrice * item.quantity,
      0
    );

    await cart.save();

    return res.status(200).json({ success: true, message: "Item removed from cart", cart });
  } catch (error) {
    console.error("Error removing from cart:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
