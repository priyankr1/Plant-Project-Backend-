import express from "express";
import {
  addItem,
  editItem,
  getAllItem,
  getItemById,
  deleteItem,
  getItemByCategory,
} from "../../controllers/product/item.controller.js";
import { uploadBannerImages } from "../../middleware/multer.js";

const itemRouter = express.Router();

// Create (Add Item)
itemRouter.post("/add",uploadBannerImages, addItem);

// Update (Edit Item)
itemRouter.post("/edit/:itemId",uploadBannerImages, editItem);

// Read (Get All Items)
itemRouter.get("/get", getAllItem);

// Read (Get Single Item by ID)
itemRouter.get("/get-id/:itemId", getItemById);

// Delete (Remove Item)
itemRouter.delete("/delete/:itemId", deleteItem);

// get item by category
itemRouter.get("/item-category",getItemByCategory);

export default itemRouter;
