import VendorModel from "../../models/vender/vender.model.js";

const addVendor = async (req, res) => {
  try {
    const userId = req?.user?.id;
    if (!userId) {
      res.status(401).json({ success: false, message: "UserId is missing" });
    }
    let {
      vendorName,
      vendorEmail,
      vendorPhone,
      GSTNumber,
      address,
      city,
      state,
      dueAmount,
    } = req.body;

    if (vendorEmail) {
      vendorEmail = vendorEmail?.trim().toLowerCase();
    }

    if (
      !vendorName?.trim() ||
      !vendorEmail ||
      !vendorPhone?.trim() ||
      !GSTNumber?.trim() ||
      !address?.trim() ||
      !city?.trim() ||
      !state?.trim()
    ) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are required." });
    }

    const existingVendor = await VendorModel.findOne({
      $or: [{ vendorEmail }, { vendorPhone }],
    });

    if (existingVendor) {
      return res
        .status(400)
        .json({ success: false, message: "Vendor already exists." });
    }

    const vendor = await VendorModel.create({
      vendorName,
      vendorEmail,
      vendorPhone: vendorPhone?.trim(),
      GSTNumber: GSTNumber?.trim(),
      address,
      city: city?.trim(),
      state: state?.trim(),
      dueAmount,
      createdBy: userId,
    });

    return res.status(201).json({
      success: true,
      message: "Vendor created successfully.",
      vendor,
    });
  } catch (error) {
    console.error("Error adding vendor:", error);
    return res.status(500).json({
      success: false,
      message: "Server error. Please try again later.",
    });
  }
};

const editVendor = async (req, res) => {
  try {
    const { vendorId } = req?.params;
    if (!vendorId) {
      return res
        .status(401)
        .json({ success: false, message: "Missing vendorID" });
    }
    const updateData = req?.body  || {};
    if (!updateData) {
      return res.status(401).json({ success: false, message: "Missing data" });
    }
    const userId = req?.user?.id;
    if (!vendorId) {
      return res
        .status(400)
        .json({ success: false, message: "Vendor ID is required" });
    }
    if (!updateData) {
      return res.status(400).json({ success: false, message: "Missing data" });
    }
    updateData.updatedBy = userId;

    const vendor = await VendorModel.findByIdAndUpdate(
      vendorId,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!vendor) {
      return res
        .status(401)
        .json({ success: false, message: "Vendor not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Vendor updated successfully",
      vendor,
    });
  } catch (error) {
    console.error("Error updating vendor:", error);
    return res.status(500).json({
      success: false,
      message: "Server error. Please try again later.",
    });
  }
};

const getVendor = async (req, res) => {
  try {
    const vendors = await VendorModel.find();

    if (!vendors || vendors.length === 0) {
      return res
        .status(401)
        .json({ success: false, message: "No vendors found" });
    }

    return res.status(200).json({ success: true, vendors });
  } catch (error) {
    console.error("Error fetching vendors:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

const getVendorById = async (req, res) => {
  try {
    const { vendorId } = req?.params;

    if (!vendorId) {
      return res
        .status(400)
        .json({ success: false, message: "Missing Vendor ID" });
    }

    const vendor = await VendorModel.findById(vendorId);

    if (!vendor) {
      return res
        .status(401)
        .json({ success: false, message: "Vendor not found" });
    }

    return res.status(200).json({ success: true, vendor });
  } catch (error) {
    console.error("Error fetching vendor by ID:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export { addVendor, editVendor, getVendor, getVendorById };

