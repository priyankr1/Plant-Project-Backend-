import express from 'express'
import { addToWishlist, getWishlist, removeFromWishlist } from '../../controllers/wishlist/wishlist.controller.js';
import { addToWishlistValidator, removeFromWishlistValidator } from '../../middleware/validators/wishlistValidator.js';

const wishlistRouter=express.Router();

wishlistRouter.post('/add-wishlist',addToWishlistValidator,addToWishlist)
wishlistRouter.get('/get-wishlist',getWishlist)
wishlistRouter.delete('/delete-wishlist/:itemId',removeFromWishlistValidator,removeFromWishlist)

export default wishlistRouter;