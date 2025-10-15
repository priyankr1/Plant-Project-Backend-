import express from "express";
import {
  addSubCategory,
  getAllSubCategories,
  updateSubCategory,
  deleteSubCategory,
  getSubCategoryByCategory,
} from "../../controllers/product/subCategory.controller.js"

const subCategoryRouter = express.Router();

// Add a new subcategory
subCategoryRouter.post("/add", addSubCategory);

// Get all subcategories
subCategoryRouter.get("/get-all", getAllSubCategories);

// Update subcategory
subCategoryRouter.put("/:id", updateSubCategory);

// Delete subcategory
subCategoryRouter.delete("/:categoryId", deleteSubCategory);

subCategoryRouter.get("/get-subCategories/:categoryId",getSubCategoryByCategory)

export default subCategoryRouter;
