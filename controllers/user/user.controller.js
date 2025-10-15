import userModel from "../../models/auth/auth.model.js";
import { v2 as cloudinary } from "cloudinary";

const getProfile = async (req, res) => {
  try {
    const userId = req?.user?.id;
    console.log(userId)
    if (!userId) {
      res.status(401).json({ success: false, message: "userid is not send" });
    }
    let userData = await userModel.findById(userId).select("-password");
    console.log(userData)

    if (!userData) {
      return res.status(401).json({ success: false, message: "User not found" });
    }
    res.json({ success: true, userData });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
const updateProfile = async (req, res) => {
  try {
    const userid = req?.user?.id;
    const { name, dob,contact,gender} = req?.body || {}; 

    const imageFile = req?.file;

    if (!userid) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    if(!contact){
      return res.status(400).json({ success: false, message: "Contact number is required" });
    }
    // update object
    const updateData = { name, dob, contact, gender };

    if (imageFile) {

      const imageUpload = await cloudinary.uploader.upload(imageFile.path, {
        resource_type: "image",
      });
      updateData.image = imageUpload?.secure_url;
    }

    // update user profile
    const user = await userModel
      .findByIdAndUpdate(userid, updateData, { new: true }).select("-password");
    if (!user) {
      return res.status(401).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

export { getProfile, updateProfile };
