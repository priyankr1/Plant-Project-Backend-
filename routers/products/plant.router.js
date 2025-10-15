import express from "express";
import { uploadPlantImages } from "../../middleware/multer.js";
import { addPlant, getPlantById, updatePlant, deletePlant, getAllPlants } from "../../controllers/product/plant.controller.js";

const plantRouter = express.Router();

// Add Plant
plantRouter.post("/add/:plantId", uploadPlantImages, addPlant);

// Get Plant by ID
plantRouter.get("/get/:plantId", getPlantById);

// Get all plants with pagination
// Frontend can call: /get?page=1&limit=10
plantRouter.get("/get-all", getAllPlants);

// Update Plant
plantRouter.put("/edit/:plantId", uploadPlantImages, updatePlant);

// Delete Plant
plantRouter.delete("/delete/:plantId", deletePlant);

export default plantRouter;
