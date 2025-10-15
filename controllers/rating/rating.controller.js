import Rating from "../../models/rating/rating.model.js";

//  Add Rating
export const addRating = async (req, res) => {
  try {
    const userId = req?.user?.id;
    if (!userId) {
      return res.status(400).json({ success: false, message: "User not found" });
    }

    const { itemId, rating, feedback } = req?.body  || {};

    const ratingData = await Rating.create({
      userId,
      itemId,
      rating,
      feedback,
    });

    return res.status(201).json({
      success: true,
      message: "Rating added successfully",
      data: ratingData,
    });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Update Rating
export const updateRating = async (req, res) => {
  try {
    const userId = req?.user?.id;
    const { ratingId } = req?.params || {};
    const { rating, feedback } = req?.body  || {};

    const updatedRating = await Rating.findOneAndUpdate(
      { _id: ratingId, userId },
      { rating, feedback, updatedBy: userId },
      { new: true }
    );

    if (!updatedRating) {
      return res.status(404).json({ success: false, message: "Rating not found or not authorized" });
    }

    return res.status(200).json({
      success: true,
      message: "Rating updated successfully",
      data: updatedRating,
    });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Delete Rating
export const deleteRating = async (req, res) => {
  try {
    const userId = req?.user?.id;
    const { ratingId } = req?.params || {};

    const deletedRating = await Rating.findOneAndDelete({
      _id: ratingId,
      userId,
    });

    if (!deletedRating) {
      return res.status(404).json({ success: false, message: "Rating not found or not authorized" });
    }

    return res.status(200).json({
      success: true,
      message: "Rating deleted successfully",
    });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get All Ratings
export const getAllRatings = async (req, res) => {
  try {
    const ratings = await Rating.find()
      .populate("userId", "name email")
      .populate("itemId", "name description")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: ratings.length,
      data: ratings,
    });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get Ratings By User ID
export const getRatingsByUser = async (req, res) => {
  try {
    const userId = req?.params?.userId || req?.user?.id;

    const ratings = await Rating.find({ userId })
      .populate("itemId", "name description")
      .sort({ createdAt: -1 });

    if (!ratings.length) {
      return res.status(404).json({ success: false, message: "No ratings found for this user" });
    }

    return res.status(200).json({
      success: true,
      count: ratings.length,
      data: ratings,
    });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};
