import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import employeModel from "../../models/employe/employe.model.js";
import RoleModel from "../../models/admin/role.model.js";
import Email from "../../utils/email.js";
import otpModel from "../../models/auth/OTP.model.js";

//TOKEN HELPERS
const createAccessToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "24h" }); // 24h hour
};

const createRefreshToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, { expiresIn: "7d" }); // 7 days
};

const employeRegistration = async (req, res) => {
  try {
    let {
      name,
      gender,
      joiningDate,
      password,
      qualification,
      designation,
      email,
      contact,
    } = req?.body  || {};

    email=email?.trim().toLowerCase();

    const hashedPassword = await bcrypt.hash(password, 10);
    const defaultRole = await RoleModel.findOne({ role: "employe" });

    const accessToken = createAccessToken(data);
    const refreshToken = createRefreshToken(data?._id);

    const employeData = new employeModel({
      name,
      password: hashedPassword,
      joiningDate,
      gender,
      email,
      role: defaultRole?._id,
      contact,
      qualification,
      designation,
      refreshToken,
    });

    let data = await employeData?.save();
    data = await data.populate("role", "role");

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/",
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    data?.toObject();
    delete data?.password;
    delete user?.__v;
    delete user?.updatedAt;
    delete user?.createdAt;
    delete user?.createdBy;
    delete user?.updatedBy;
    delete user?._id;
    delete user?.joiningDate;

    return res.status(201).json({
      success: true,
      message: "Successfull register",
      data,
      refreshToken,
    });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const employeLogin = async (req, res) => {
  try {
    let { email} = req?.body || {};
    const {password }=req?.body || {};

    let user = await employeModel
      .findOne({ email })
      .select("+password")
      .populate("role", "role");

    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Email not registered" });
    }

    const isMatch = await bcrypt.compare(password, user?.password);

    if (!isMatch) {
      return res.json({ success: false, message: "The password is incorrect" });
    }

    const refreshToken = createRefreshToken(user?._id);

    user.refreshToken = refreshToken;
    user = await user.save();

    user?.toObject();

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    delete user?.password;
    delete user?.__v;
    delete user?.updatedAt;
    delete user?.createdAt;
    delete user?.createdBy;
    delete user?.updatedBy;
    delete user?.joiningDate;

    const accessToken = createAccessToken(user);

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/",
      maxAge: 24 * 60 * 60 * 1000,
    });
    delete user?._id;
    return res
      .status(200)
      .json({ success: true, message: "User login", refreshToken, user });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};
const logoutEmploye = async (req, res) => {
  try {
    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: false,
      sameSite: "Strict",
    });
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: false,
      sameSite: "Strict",
    });

    return res.status(200).json({
      success: true,
      message: "User logged out successfully",
    });
  } catch (error) {
    console.error("Logout error:", error?.message);
    return res.status(500).json({ success: false, message: error?.message });
  }
};

// REFRESH TOKEN
const refreshAccessToken = async (req, res) => {
  try {
    const token =
      req?.cookies?.refreshToken ||
      req?.query?.refreshToken ||
      req?.body?.refreshToken  || {};
    console.log(token);
    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "No refresh token" });
    }

    jwt.verify(token, process.env.JWT_REFRESH_SECRET, async (err, decoded) => {
      if (err) {
        return res
          .status(403)
          .json({ success: false, message: "Invalid refresh token" });
      }
      const userId = decoded?.id;
      const user = await employeModel.findById({ userId }).lean();

      delete user?.password;
      delete user?.__v;
      delete user?.updatedAt;
      delete user?.createdAt;
      delete user?.createdBy;
      delete user?.updatedBy;
      delete user?.joiningDate;

      const accessToken = createAccessToken(user);
      res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/",
      maxAge: 24 * 60 * 60 * 1000,
    });
  
      res.json({ success: true, message: "Access token created" });
    });
  } catch (error) {
    console.log(error.message);
    res.status(501).json({ success: false, message: error.message });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req?.body  || {};

    const user = await employeModel.findOne({ email });
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "User not found with this email" });
    }
    let otp = Math.floor(100000 + Math.random() * 900000).toString();
    const EmailService = new Email(user);
    await EmailService.sendPasswordReset(otp);
    otp = await bcrypt.hash(otp, 10);
    const otpModel = await otpModel.create({
      userId: user?._id,
      otp,
    });
    return res.status(200).json({ success: true, message: "Otp send in mail" });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req?.body  || {};
    const employe = await employeModel.findOne({ email });
    if (!employe) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid email id" });
    }
    const isMatch = await otpModel.findOne({ userId: employe._id });
    if (!isMatch) {
      return res
        .status(400)
        .json({ success: false, message: "Otp is Expired" });
    }
    let OTP = await bcrypt.compare(otp, isMatch.otp);
    if (!OTP) {
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }
    return res.status(200).json({ success: true, message: "Valid OTP" });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};
const addPassword = async (req, res) => {
  try {
    let { email, password } = req?.body  || {};

    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Please enter the credentials" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    let user = await employeModel
      .findOneAndUpdate(
        { email },
        {
          password: hashedPassword,
        },
        { new: true }
      )

    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "Employe not found" });
    }
    const refreshToken = createRefreshToken(user?._id);

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    user.refreshToken=refreshToken;
    user.save();

    user.toObject();
    delete user?.password;
    delete user?.__v;
    delete user?.updatedAt;
    delete user?.createdAt;
    delete user?.createdBy;
    delete user?.updatedBy;
    delete user?.joiningDate;

    const accessToken = createAccessToken(user);
    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    delete user?._id;

    return res.status(200).json({
      success: true,
      user,
      refreshToken,
      message: "Password updated",
    });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};
export { employeRegistration, employeLogin, logoutEmploye, refreshAccessToken, addPassword, verifyOtp, forgotPassword };
