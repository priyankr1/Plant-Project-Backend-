import mongoose from "mongoose";

const itemSchema =new mongoose.Schema({
  category: {
    type: String,
    required: true,
  },
  subCategory:{
    type: [String],
    required: true,
  },
  colorCategory:{ // color define
    type:[String],
  },
  name: {
    type: String,
    required: true,
  },
  description:{
    type: [String],
    required: true,
  },
  sellingPrice: {
    type: Number,
    required: true,
  },
  offerPrice:{
    type:Number,
    required:true
  },
  stock:{
    type:Number,
    required:true,
    default:0
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "employe",
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "employe",
  },
}, { timestamps: true });
const itemModel = mongoose.model('item', itemSchema);
export default itemModel;