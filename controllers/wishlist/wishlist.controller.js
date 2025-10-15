import plantModel from "../../models/product/plant.product.js";
import WishlistModel from "../../models/wishlist/wishlist.model.js";

// Add item to wishlist
export const addToWishlist = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { plantId, size, potName, color, colorImg } = req?.body || {};

    if (!userId || !plantId || !size) {
      return res.status(400).json({ success: false, message: "Missing required fields." });
    }

    // Check if plant exists
    const plant = await plantModel.findById(plantId);
    if (!plant) return res.status(401).json({ success: false, message: "Plant not found." });

    // Find wishlist
    let wishlist = await WishlistModel.findOne({ userId });

    const newItem = { plantId, size, potName, color, colorImg };

    if (wishlist) {
      // Check if item already exists using optional chaining
      const exists = wishlist?.items?.find(
        item =>
          item?.plantId?.toString() === plantId &&
          item?.size === size &&
          item?.potName === potName &&
          item?.color === color
      );

      if (exists) {
        return res.status(400).json({ success: false, message: "Item already in wishlist." });
      }

      wishlist.items = [...(wishlist.items ?? []), newItem];
      await wishlist.save();
    } else {
      wishlist = await WishlistModel.create({
        userId,
        items: [newItem],
      });
    }

    res.status(201).json({ success: true, wishlist });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get wishlist
export const getWishlist = async (req, res) => {
  try {
    const userId = req.user?.id;
    const wishlist = await WishlistModel.findOne({ userId }).populate("items.plantId");

    if (!wishlist?.items?.length) {
      return res.status(200).json({ success: true, items: [] });
    }

    // Format items
    const formattedItems = wishlist.items.map(item => ({
      plantId: item?.plantId?._id,
      plantName: item?.plantId?.plantName,
      size: item?.size,
      potName: item?.potName,
      color: item?.color,
      colorImg: item?.colorImg
    }));

    res.status(200).json({ success: true, items: formattedItems });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Remove item from wishlist
export const removeFromWishlist = async (req, res) => {
  try {
    const userId = req?.user?.id;
    const { itemId } = req?.param || {};

    const wishlist = await WishlistModel.findOne({ userId });

    if (!wishlist?.items?.length) {
      return res.status(401).json({ success: false, message: "Wishlist is empty." });
    }

    wishlist.items = wishlist?.items?.filter(item => item?._id?.toString() !== itemId);

    await wishlist.save();

    res.status(200).json({ success: true, message: "Item removed successfully.", wishlist });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};
