import subCategoryModel from "../../models/product/subCategoy.product.js";
import categoryModel from "../../models/product/category.product.js";

// Add SubCategory
export const addSubCategory = async (req, res) => {
  try {
    const { categoryId, subCategoryName } = req?.body || {};
    const userId = req?.user?._id;

    if (!categoryId || !subCategoryName) {
      return res.status(400).json({ success: false, msg: "CategoryId and SubCategoryName are required" });
    }

    const categoryExists = await categoryModel.findById(categoryId).lean();
    if (!categoryExists) {
      return res.status(404).json({ success: false, msg: "Category not found" });
    }

    let subCategoryDoc = await subCategoryModel.findOne({ categoryId });

    if (subCategoryDoc) {
      if (subCategoryDoc.subCategoryName?.includes(subCategoryName)) {
        return res.status(409).json({ success: false, msg: "Subcategory already exists" });
      }

      subCategoryDoc?.subCategoryName?.push(subCategoryName);
      subCategoryDoc.updatedBy = userId;
      const updated = await subCategoryDoc.save();

      return res.status(200).json({ success: true, data: updated });
    }

    const newSubCategory = new subCategoryModel({
      categoryId,
      subCategoryName: [subCategoryName],
      createdBy: userId,
      updatedBy: userId,
    });

    const saved = await newSubCategory.save();
    res.status(201).json({ success: true, data: saved });

  } catch (error) {
    console.error("Error in addSubCategory:", error?.message);
    res.status(500).json({ success: false, msg: "Internal Server Error", error: error?.message });
  }
};


// Get All SubCategories
export const getAllSubCategories = async (req, res) => {
  try {
    const subCategories = await subCategoryModel
      .find()
      .populate("categoryId", "category");

    res.status(200).json({ success: true, data: subCategories });
  } catch (error) {
    console.error("Error in getAllSubCategories:", error?.message);
    res.status(500).json({ success: false, msg: error?.message });
  }
};


// Get SubCategory by CategoryId
export const getSubCategoryByCategory = async (req, res) => {
  try {
    const { categoryId } = req?.params;
    if (!categoryId) {
      return res.status(400).json({ success: false, msg: "Missing category ID" });
    }

    const subCategories = await subCategoryModel
      .findOne({ categoryId })
      .populate("categoryId", "category")
      .lean();

    if (!subCategories) {
      return res.status(404).json({ success: false, msg: "No subcategories found for this category" });
    }

    res.status(200).json({ success: true, data: subCategories });
  } catch (error) {
    console.error("Error in getSubCategoryByCategory:", error?.message);
    res.status(500).json({ success: false, msg: error?.message });
  }
};


// Update SubCategory (rename inside array)
export const updateSubCategory = async (req, res) => {
  try {
    const { categoryId, oldSubCategoryName, newSubCategoryName } = req?.body || {};
    const userId = req?.user?._id;

    if (!categoryId || !oldSubCategoryName || !newSubCategoryName) {
      return res.status(400).json({ success: false, msg: "categoryId, oldSubCategoryName, and newSubCategoryName are required" });
    }

    const categoryExists = await categoryModel.findById(categoryId).lean();
    if (!categoryExists) {
      return res.status(404).json({ success: false, msg: "Category not found" });
    }

    const subCategoryDoc = await subCategoryModel.findOne({ categoryId });
    if (!subCategoryDoc) {
      return res.status(404).json({ success: false, msg: "No subcategories found for this category" });
    }

    if (!subCategoryDoc.subCategoryName?.includes(oldSubCategoryName)) {
      return res.status(404).json({ success: false, msg: "Old subcategory not found" });
    }

    if (subCategoryDoc.subCategoryName?.includes(newSubCategoryName)) {
      return res.status(409).json({ success: false, msg: "New subcategory already exists" });
    }

    const updatedDoc = await subCategoryModel.findOneAndUpdate(
      { categoryId, "subCategoryName": oldSubCategoryName },
      {
        $set: {
          "subCategoryName.$": newSubCategoryName,
          updatedBy: userId
        }
      },
      { new: true }
    ).populate("categoryId", "category");

    return res.status(200).json({ success: true, msg: "Subcategory updated successfully", data: updatedDoc });
  } catch (error) {
    console.error("Error in updateSubCategory:", error?.message);
    res.status(500).json({ success: false, msg: error?.message });
  }
};


// Delete SubCategory (remove one from array)
export const deleteSubCategory = async (req, res) => {
  try {
    const {categoryId}=req?.params;
    const { subCategoryName } = req?.body || {};
    const userId = req?.user?._id;

    if (!categoryId || !subCategoryName) {
      return res.status(400).json({ success: false, msg: "categoryId and subCategoryName are required" });
    }

    const subCategoryDoc = await subCategoryModel.findOne({ categoryId });
    if (!subCategoryDoc) {
      return res.status(404).json({ success: false, msg: "No subcategories found for this category" });
    }

    if (!subCategoryDoc.subCategoryName?.includes(subCategoryName)) {
      return res.status(404).json({ success: false, msg: "Subcategory not found" });
    }

    const updatedDoc = await subCategoryModel.findOneAndUpdate(
      { categoryId },
      {
        $pull: { subCategoryName: subCategoryName },
        $set: { updatedBy: userId }
      },
      { new: true }
    ).populate("categoryId", "category");

    return res.status(200).json({ success: true, msg: "Subcategory deleted successfully", data: updatedDoc });
  } catch (error) {
    console.error("Error in deleteSubCategory:", error?.message);
    res.status(500).json({ success: false, msg: error?.message });
  }
};
