import express from "express";
import {
  addVendor,
  editVendor,
  getVendor,
  getVendorById,
} from "../../controllers/admin/vandor.controller.js";
import { validateVendor } from "../../middleware/validators/vendorValidator.js";
const vendorRouter = express.Router();

//vendor router
vendorRouter.post("/add-vendor",validateVendor, addVendor);
vendorRouter.post("edit-vendor/:vendorId", editVendor);
vendorRouter.get("/all-vendor",getVendor);
vendorRouter.get("/get-vender/:vendorId", getVendorById);

export default vendorRouter;
