import express from 'express';
import { addRating, deleteRating, getAllRatings, getRatingsByUser, updateRating } from '../../controllers/rating/rating.controller.js';

const ratingRouter = express.Router();

ratingRouter.post('/add',addRating);
ratingRouter.post('/edit',updateRating);
ratingRouter.get('/get-all',getAllRatings);
ratingRouter.post('/delete',deleteRating);
ratingRouter.get('/get-user',getRatingsByUser);

export default ratingRouter;