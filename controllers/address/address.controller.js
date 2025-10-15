import addressModel from "../../models/auth/address.model.js";
import axios from "axios";

// Add Address Controller
export const addAddress = async (req, res) => {
  try {
    const userId = req.user?.id; 

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const {
      fullName,
      phoneNumber,
      alternateNumber,
      street,
      city,
      state,
      postalCode,
      landmark,
      addressType,
      isDefault
    } = req?.body  || {};

    // Basic validation
    if (!fullName || !phoneNumber || !street || !city || !state || !postalCode) {
      return res.status(400).json({ success: false, message: "Required fields are missing" });
    }

    const newAddress = new addressModel({
      userId,
      fullName,
      phoneNumber,
      alternateNumber,
      street,
      city,
      state,
      postalCode,
      landmark,
      addressType,
      isDefault: !!isDefault 
    });

    await newAddress.save();

    
    res.status(201).json({
      success: true,
      message: "Address added successfully",
      address: newAddress,
    });
  } catch (error) {
    console.error("Error in addAddress:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


export const getMyAddresses = async (req, res) => {
  try {
    const userId = req.user?.id;

    const addresses = await addressModel.find({ userId });

    res.status(200).json({
      success: true,
      message: "Addresses fetched successfully",
      addresses,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};


export const getAddressById = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { id } = req?.params;

    const address = await addressModel.findOne({ _id: id, userId });

    if (!address) {
      return res.status(401).json({ success: false, message: "Address not found" });
    }

    res.status(200).json({
      success: true,
      message: "Address fetched successfully",
      address,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};


export const updateAddress = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { id } = req?.params;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    // Whitelist allowed fields to update
    const {
      fullName,
      phoneNumber,
      alternateNumber,
      street,
      city,
      state,
      postalCode,
      landmark,
      addressType,
      isDefault
    } = req?.body  || {};

    const updatedData = {
      ...(fullName && { fullName }),
      ...(phoneNumber && { phoneNumber }),
      ...(alternateNumber && { alternateNumber }),
      ...(street && { street }),
      ...(city && { city }),
      ...(state && { state }),
      ...(postalCode && { postalCode }),
      ...(landmark && { landmark }),
      ...(addressType && { addressType }),
      ...(typeof isDefault !== "undefined" && { isDefault: !!isDefault })
    };

    const address = await addressModel.findOneAndUpdate(
      { _id: id, userId },
      updatedData,
      { new: true }
    );

    if (!address) {
      return res.status(401).json({ success: false, message: "Address not found" });
    }

    res.status(200).json({
      success: true,
      message: "Address updated successfully",
      address,
    });
  } catch (error) {
    console.error("Error in updateAddress:", error?.message);
    res.status(500).json({ success: false, message: error?.message || "Server Error" });
  }
};

export const deleteAddress = async (req, res) => {
  try {
    const userId = req?.user?.id;
    const { id } = req?.params;

    const address = await addressModel.findOneAndDelete({ _id: id, userId });

    if (!address) {
      return res.status(401).json({ success: false, message: "Address not found" });
    }

    res.status(200).json({
      success: true,
      message: "Address deleted successfully",
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};


export const setDefaultAddress = async (req, res) => {
  try {
    const userId = req?.user?.id;
    const { id } = req?.params;

  
    await addressModel.updateMany({ userId }, { $set: { isDefault: false } });


    const updatedAddress = await addressModel.findOneAndUpdate(
      { _id: id, userId },
      { $set: { isDefault: true } },
      { new: true }
    );

    if (!updatedAddress) {
      return res.status(401).json({ success: false, message: "Address not found" });
    }

    res.status(200).json({
      success: true,
      message: "Default address set successfully",
      address: updatedAddress,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

//get city 
export const getCity = async (req, res) => {
  const pin = req?.params?.pin?.trim();
  console.log("PIN requested:", pin);

  if (!pin) return res.status(400).json({ error: "PIN code required" });

  try {
    const { data } = await axios.get(`https://api.zippopotam.us/in/${pin}`, {
      timeout: 5000,
      headers: { "User-Agent": "Mozilla/5.0" },
    });

    if (!data?.places?.length) {
      return res.status(401).json({ error: "Invalid PIN" });
    }

    const place = data?.places[0];
    const result = {
      district: place["place name"],
      state: place["state"],
      lat: place["latitude"],
      lng: place["longitude"],
    };

    console.log("Result prepared:", result);
    res.json(result);

  } catch (err) {
    console.error("Error fetching postal API:", err.response?.status || err.message);
    if (err.response?.status === 404) {
      return res.status(401).json({ error: "Invalid PIN" });
    }
    res.status(500).json({ error: "Lookup failed" });
  }
};


