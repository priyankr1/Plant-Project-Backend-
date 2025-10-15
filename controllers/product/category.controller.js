import categoryModel from "../../models/product/category.product.js";


// Add new category
export const addCategory = async (req, res) => {
  try {
    const userId = req?.user?.id;
    const { category } = req?.body || {};

    if (!category) {
      return res.status(400).json({ success: false, message: "Category name is required" });
    }
  
    const existing = await categoryModel.findOne({ category: category.trim() });

    if (existing) {
      return res.status(400).json({ success: false, message: "Category already exists" });
    }

    const newCategory = new categoryModel({ 
      category: category?.trim(),
      createdBy: userId
    });
    
    await newCategory.save();
  
    return res.status(201).json({ success: true, message: "Category created", data: newCategory });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Delete category
export const deleteCategory = async (req, res) => {
  try {
    const { categoryId } = req?.params || {};

    const deleted = await categoryModel.findByIdAndDelete(categoryId);

    if (!deleted) {
      return res.status(401).json({ success: false, message: "Category not found" });
    }

    return res.status(200).json({ success: true, message: "Category deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Edit category
export const editCategory = async (req, res) => {
  try {
    const userId=req?.user?.id;
    const {  category } = req?.body || {};
    const { categoryId } = req?.params || {};

    if (!categoryId || !category?.trim()) {
      return res.status(400).json({ success: false, message: "Category ID and name are required" });
    }

    const updated = await categoryModel.findByIdAndUpdate(
      categoryId,
      { category: category.trim(), updatedBy: userId },
      { new: true }
    );

    if (!updated) {
      return res.status(401).json({ success: false, message: "Category not found" });
    }

    return res.status(200).json({ success: true, message: "Category updated", data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get all categories
export const getAllCategories = async (req, res) => {
  try {
    const categories = await categoryModel.find({});
    return res.status(200).json({ success: true, data: categories });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get single category by ID
export const getCategoryById = async (req, res) => {
  try {
    const { categoryId } = req?.params;
    if (!categoryId) {
      return res.status(400).json({ success: false, message: "Category ID is required" });
    }

    const category = await categoryModel.findById(categoryId);
    if (!category) {
      return res.status(401).json({ success: false, message: "Category not found" });
    }

    return res.status(200).json({ success: true, data: category });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
