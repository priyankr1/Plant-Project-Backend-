import mongoose from "mongoose";

const wishlistSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [
      {
        plantId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Plant",
          required: true,
        },
        size: {
          type: String,
          required: true,
        },
        potName: {
          type: String,
        },
        color: {
          type: String,
        },
        colorImg: {
          type: String,
        },
      },
    ],
  },
  { timestamps: true }
);

const WishlistModel = mongoose.model("Wishlist", wishlistSchema);
export default WishlistModel;
