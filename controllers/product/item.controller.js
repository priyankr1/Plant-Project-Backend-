import itemModel from "../../models/product/item.product.js";
import subCategoryModel from "../../models/product/subCategoy.product.js";
import imageModel from "../../models/product/Image.product.js";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import { generateQrForPlant } from "../../utils/qrcodeGenrater.js";

// Add Item with multiple images
export const addItem = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const userId = req?.user?.id;
    const {
      category,
      subCategory,
      colorCategory,
      name,
      description,
      offerPrice,
      sellingPrice,
      stock,
      careDescription,
    } = req?.body || {};

    // validate category + subCategory
    const subCategoryData = await subCategoryModel
      .findOne({
        subCategoryName: {
          $in: Array.isArray(subCategory) ? subCategory : [subCategory],
        },
      })
      .populate("categoryId", "category");

    if (
      !subCategoryData ||
      category !== subCategoryData?.categoryId?.category
    ) {
      await session.abortTransaction();
      return res
        .status(401)
        .json({ success: false, message: "Invalid subCategory or category" });
    }

    // create Item
    const itemData = new itemModel({
      category,
      subCategory: Array.isArray(subCategory) ? subCategory : [subCategory],
      colorCategory: colorCategory ?? [],
      name,
      description: Array.isArray(description) ? description : [description],
      sellingPrice,
      offerPrice,
      stock,
      createdBy: userId,
    });

    await itemData.save({ session });

    // Handle multiple image uploads
    const files = req?.files;
    console.log(files.length);
    console.log(files[0]);
    if (!files || files?.length === 0) {
      await session.abortTransaction();
      return res
        .status(400)
        .json({ success: false, message: "At least 1 image file is required" });
    }

    if (files.length > 8) {
      await session.abortTransaction();
      return res
        .status(400)
        .json({ success: false, message: "Maximum 8 images allowed" });
    }

    let uploadedUrls = [];
    for (let file of files) {
      console.log(file);
      const cloudRes = await cloudinary.uploader.upload(file.path, {
        folder: "products",
        resource_type: "image",
      });
      uploadedUrls.push(cloudRes.secure_url);
    }

    const imageData = new imageModel({
      productId: itemData?._id,
      imageUrl: uploadedUrls,
      createdBy: userId,
    });

    await imageData.save({ session });

    let qrDoc;
    if (itemData.category === "Plant") {
      qrDoc = await generateQrForPlant(
        itemData?._id,
        careDescription
      );
    }
    console.log(qrDoc);
    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({
      success: true,
      message: "Item added successfully",
      itemData,
      imageData,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.log(error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Edit Item
export const editItem = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { itemId } = req?.params;
    const userId = req?.user?.id;

    const {
      category,
      subCategory,
      colorCategory,
      name,
      description,
      sellingPrice,
      stock,
      offerPrice,
      existingBanner,
    } = req?.body || {};

    const subCategoryData = await subCategoryModel
      .findOne({
        subCategoryName: {
          $in: Array.isArray(subCategory) ? subCategory : [subCategory],
        },
      })
      .populate("categoryId", "category");
    if (
      !subCategoryData ||
      category !== subCategoryData?.categoryId?.category
    ) {
      await session.abortTransaction();
      return res
        .status(401)
        .json({ success: false, message: "Invalid subCategory or category" });
    }

    let updateFields = {
      category,
      subCategory: Array.isArray(subCategory) ? subCategory : [subCategory],
      colorCategory,
      name,
      sellingPrice,
      description,
      stock,
      offerPrice,
      updatedBy: userId,
    };

    const itemData = await itemModel.findByIdAndUpdate(itemId, updateFields, {
      new: true,
      runValidators: true,
      session,
    });

    if (!itemData) {
      await session.abortTransaction();
      return res
        .status(401)
        .json({ success: false, message: "Item not found" });
    }

    // Handle multiple images if files provided
    if (req?.files && req?.files?.length > 0) {
      if (req?.files?.length > 8) {
        await session.abortTransaction();
        return res
          .status(400)
          .json({ success: false, message: "Maximum 8 images allowed" });
      }

      let uploadedUrls = [];
      for (let i = 0; i < existingBanner?.length; i++) {
        uploadedUrls.push(existingBanner[i]);
      }

      for (let file of req?.files) {
        const cloudRes = await cloudinary.uploader.upload(file.path, {
          folder: "products",
        });
        uploadedUrls.push(cloudRes.secure_url);
      }
      await imageModel.findOneAndUpdate(
        { productId: itemId },
        { imageUrl: uploadedUrls, updatedBy: userId },
        { new: true, session }
      );
    }
    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      success: true,
      message: "Item updated successfully",
      itemData,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error(error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get All Items
export const getAllItem = async (req, res) => {
  try {
    const page = parseInt(req?.query?.page ?? 1, 10);
    const limit = Math.min(parseInt(req?.query?.limit ?? 10, 10), 50);
    const skip = (page - 1) * limit;

    const items = await itemModel.find({}).skip(skip).limit(limit).lean();

    if (!items?.length) {
      return res
        .status(404)
        .json({ success: false, message: "No items found" });
    }

    // Include images
    const itemsWithImages = await Promise.all(
      items.map(async (item) => {
        const images = await imageModel
          .findOne({ productId: item?._id })
          .lean();
        return { ...item, images };
      })
    );

    const totalItems = await itemModel.countDocuments();

    return res.status(200).json({
      success: true,
      page,
      limit,
      total: totalItems,
      totalPages: Math.ceil(totalItems / limit),
      items: itemsWithImages,
    });
  } catch (error) {
    console.error("getAllItem error:", error?.message);
    return res.status(500).json({ success: false, message: error?.message });
  }
};

// Get Item by ID
export const getItemById = async (req, res) => {
  try {
    const { itemId } = req?.params;
    if (!itemId) {
      return res
        .status(400)
        .json({ success: false, message: "Item ID required" });
    }

    const item = await itemModel.findById(itemId);
    if (!item) {
      return res
        .status(401)
        .json({ success: false, message: "Item not found" });
    }

    const images = await imageModel.findOne({ productId: itemId });

    return res.status(200).json({ success: true, item, images });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Delete Item
export const deleteItem = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { itemId } = req?.params;
    const userId = req?.user?.id;

    if (!itemId) {
      return res
        .status(400)
        .json({ success: false, message: "Item ID is required" });
    }

    const deletedItem = await itemModel.findByIdAndDelete(itemId, { session });
    if (!deletedItem) {
      await session.abortTransaction();
      return res
        .status(401)
        .json({ success: false, message: "Item not found" });
    }

    const deletedImages = await imageModel.findOneAndDelete(
      { productId: itemId },
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      success: true,
      message: "Item deleted successfully",
      deletedItem,
      deletedImages,
      deletedBy: userId,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error(error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getItemByCategory = async (req, res) => {
  try {
    const { category } = req?.body || {};
    if (!category) {
      return res
        .status(400)
        .json({ success: false, message: "Category not found " });
    }
    const isItem = await itemModel.find({ category: category });
    if (!isItem || isItem.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "Category not found" });
    }
    return res
      .status(200)
      .json({ success: true, message: " data is send success fully", isItem });
  } catch (error) {
    console.log(error);
    return res.status(501).json({ success: false, message: error });
  }
};
