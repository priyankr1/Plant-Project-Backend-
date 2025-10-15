import express from "express";
import { addCategory, deleteCategory,editCategory,getAllCategories,getCategoryById} from "../../controllers/product/category.controller.js";


const categoryRouter = express.Router();

categoryRouter.post("/add-category", addCategory); // add category
categoryRouter.post("/edit-category/:categoryId",editCategory)
categoryRouter.delete("/category/:categoryId", deleteCategory); // delete category
categoryRouter.get("/category-all", getAllCategories);          // Get all categories
categoryRouter.get("/category/:categoryId", getCategoryById); // Get category by ID
export default categoryRouter;
