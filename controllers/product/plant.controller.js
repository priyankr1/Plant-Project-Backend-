import mongoose from "mongoose";
import plantModel from "../../models/product/plant.product.js";
import { v2 as cloudinary } from "cloudinary";
import imageModel from "../../models/product/Image.product.js";


// Add Plant Controller
export const addPlant = async (req, res) => {
  const session = await mongoose.startSession();
  let { plantWithPots } = req?.body || {};
  const { plantId } = req?.params;
  session.startTransaction();
  try {
    
    if (!plantId)
      return res.status(400).json({ success: false, message: "plantId is required" });
    
    console.log("plantId : ",plantId,"PlantWithPots : ",plantWithPots)

    if (typeof plantWithPots === "string") {
      try {
        plantWithPots = JSON.parse(plantWithPots);
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: "Invalid plantWithPots JSON format",
        });
      }
    }

    if (!Array.isArray(plantWithPots) || plantWithPots.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "plantWithPots array is required" });
    }

    // Upload images to Cloudinary
    for (let potIndex = 0; potIndex < plantWithPots.length; potIndex++) {
      const potObj = plantWithPots[potIndex];
      for (let potItemIndex = 0; potItemIndex < potObj.potsList.length; potItemIndex++) {
        const potItem = potObj.potsList[potItemIndex];
        for (let colorIndex = 0; colorIndex < potItem.availbleColor.length; colorIndex++) {
          const colorObj = potItem.availbleColor[colorIndex];
          const fieldName = `color_${potIndex}_${potItemIndex}_${colorIndex}`;
          const file = req.files.find((f) => f.fieldname === fieldName);

          if (!file) {
            throw new Error(`Image is required for color "${colorObj.color}"`);
          }

          const uploadRes = await cloudinary.uploader.upload(file.path, {
            folder: "plants",
          });
          colorObj.imagesWithPlant = uploadRes.secure_url;
        }
      }
    }

    const plantDoc = new plantModel({ plantId, plantWithPots });
    const plantData = await plantDoc.save({ session });
   

    
    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({
      success: true,
      message: "Plant with pots and images added successfully",
      plantData
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Error in addPlant:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error",
    });
  }
};

export const getAllPlants = async (req, res) => {
  try {
    const page = parseInt(req.query.page ?? 1, 10);
    const limit = Math.min(parseInt(req.query.limit ?? 10, 10), 50);
    const skip = (page - 1) * limit;

    // Fetch plants and total count simultaneously
    const [plants, totalPlants] = await Promise.all([
      plantModel
        .find({})
        .populate("plantId")
        .populate("plantWithPots.potsList.pots")
        .skip(skip)
        .limit(limit)
        .lean(),
      plantModel.countDocuments()
    ]);

    return res.status(200).json({
      success: true,
      message: "Plants retrieved successfully",
      page,
      limit,
      total: totalPlants,
      totalPages: Math.ceil(totalPlants / limit),
      data: plants,
    });
  } catch (error) {
    console.error("getAllPlants error:", error?.message);
    return res.status(500).json({
      success: false,
      message: "Server error: " + error?.message,
    });
  }
};

// Get Plant by ID
export const getPlantById = async (req, res) => {
  try {
    const { plantId } = req?.params;
    
    if (!plantId) return res.status(400).json({ success: false, message: "PlantId required" });

    const plantData = await plantModel.findById(plantId)
    .populate("plantId")
    .populate("plantWithPots.potsList.pots")
    .lean();

    const id=plantData?.plantId?._id;
    console.log(id)

    const bannerImg= await imageModel.findOne({productId:id});
    console.log(bannerImg)

    if (!plantData) return res.status(404).json({ success: false, message: "Plant not found" });
    return res.status(200).json({ success: true,plantData,bannerImg });
  } catch (error) {
    console.error("Error in getPlantById:", error?.message);
    return res.status(500).json({ success: false, message: error?.message });
  }
};

//Update Plant
export const updatePlant = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { plantId } = req?.params;
    if (!plantId) {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: "PlantId required" });
    }

    let { plantWithPots } = req?.body || {};
    if (!plantWithPots) {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: "plantWithPots array required" });
    }

    // Parse JSON if sent as string
    if (typeof plantWithPots === "string") {
      try {
        plantWithPots = JSON.parse(plantWithPots);
      } catch (err) {
        await session.abortTransaction();
        return res.status(400).json({ success: false, message: "Invalid plantWithPots JSON format" });
      }
    }

    if (!Array.isArray(plantWithPots) || plantWithPots.length === 0) {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: "plantWithPots array is required" });
    }

    for (let potIndex = 0; 
      potIndex < plantWithPots.length; potIndex++) {
      const pot = plantWithPots[potIndex];

      for (let potItemIndex = 0; potItemIndex < pot.potsList.length; potItemIndex++) {
        const potItem = pot.potsList[potItemIndex];

        for (let colorIndex = 0; colorIndex < potItem.availbleColor.length; colorIndex++) {
          const colorObj = potItem.availbleColor[colorIndex];
           const fieldName = `color_${potIndex}_${potItemIndex}_${colorIndex}`;
          const file = req.files.find((f) => f.fieldname === fieldName);

          if (!file) {
            return res.status(400).json({success:false,message:`Image is required for color "${colorObj.color}"`});
          }

          const uploadRes = await cloudinary.uploader.upload(file.path, {
            folder: "plants",
          });
          colorObj.imagesWithPlant = uploadRes.secure_url;
        }
      }
    }

    // Update plant document
    const updatedPlant = await plantModel.findByIdAndUpdate(
      plantId,
      { plantWithPots },
      { new: true, session }
    );

    if (!updatedPlant) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: "Plant not found" });
    }

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      success: true,
      message: "Plant updated successfully",
      updatedPlant,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Error in updatePlant:", error?.message);
    return res.status(500).json({ success: false, message: error?.message || "Internal Server Error" });
  }
};

// Delete Plant
export const deletePlant = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { plantId } = req?.params;
    if (!plantId) {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: "PlantId required" });
    }

    const deletedPlant = await plantModel.findByIdAndDelete(plantId, { session });
    if (!deletedPlant) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: "Plant not found" });
    }

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({ success: true, message: "Plant deleted successfully", deletedPlant });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Error in deletePlant:", error?.message);
    return res.status(500).json({ success: false, message: error?.message });
  }
};