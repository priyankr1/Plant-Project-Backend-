import express from 'express'
import { getProfile, updateProfile } from '../../controllers/user/user.controller.js';
import upload from '../../middleware/multer.js';
import { getAllPlants, getPlantById } from '../../controllers/product/plant.controller.js';
import { getAllCategories, getCategoryById } from '../../controllers/product/category.controller.js';
import { getAllSubCategories, getSubCategoryByCategory } from '../../controllers/product/subCategory.controller.js';

const userRouter=express.Router();

userRouter.get('/get-profile',getProfile);
userRouter.post('/update-profile',upload.single('image'),updateProfile)

//plant router
userRouter.get('/plant/get-all',getAllPlants);
userRouter.get("/plant/:plantId", getPlantById);
userRouter.get('/category/all',getAllCategories)
userRouter.get("/category/:categoryId", getCategoryById); // Get category by ID
userRouter.get("/get-subCategories/:categoryId",getSubCategoryByCategory)
userRouter.get("/get-all", getAllSubCategories);
export default userRouter;
