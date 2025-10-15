import express from 'express'
import { authRouter } from './auth/auth.router.js'
import userRouter from './user/user.router.js';
import addressRouter from './user/address.router.js';
import vendorRouter from './admin/vender.router.js';
import roleRouter from './admin/role.router.js';
import authUser from '../middleware/auth.js';
import wishlistRouter from './wishlist/wishlist.router.js';
import authAdmin from '../middleware/authAdmin.js';
import contactRouter from './contact/contact.router.js';
import categoryRouter from './products/category.router.js';
import subCategoryRouter from './products/subCategory.router.js';
import colorCategoryRouter from './products/colorCategory.router.js';
import employeRouter from './employe/auth.router.js';
import itemRouter from './products/item.router.js';
import plantRouter from './products/plant.router.js';
import invoiceRouter from './admin/invoice.router.js';
import ratingRouter from './rating/rating.router.js';

const router =express.Router()

//auth router
router.use('/auth',authRouter);

//user router
router.use('/user',authUser,userRouter);
router.use('/user',authUser,addressRouter);
router.use('/user',authUser,wishlistRouter)

//rating router
router.use('/rating',ratingRouter);

// product router
router.use('/product', authAdmin,categoryRouter)
router.use('/product/sub-category',authAdmin,subCategoryRouter)
router.use('/product/color-category',authAdmin,colorCategoryRouter)
router.use('/product',authAdmin,itemRouter)

//item
router.use('/item',itemRouter)

//admin router
router.use('/admin-vendor',vendorRouter);
router.use('/admin',authAdmin,roleRouter)
router.use('/admin',authAdmin,contactRouter)
router.use('/invoice',authAdmin,invoiceRouter)

//plant router for admin
router.use('/admin/plant',authAdmin,plantRouter)

// employe 
router.use('/auth/employe',employeRouter)

export default router;