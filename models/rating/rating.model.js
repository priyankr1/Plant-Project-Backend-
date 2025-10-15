import mongoose from "mongoose";

const ratingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
    },
   itemId:{
     type: mongoose.Schema.Types.ObjectId,
      ref: "items",
   },
   rating:{
    type:Number,
    required:true,
   },
   feedback:{
    type:String
   },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
    },
  },
  { timestamps: true }
);

const Rating = mongoose.model("rating", ratingSchema);
export default Rating;
