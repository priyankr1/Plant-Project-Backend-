import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import userModel from "../../models/auth/auth.model.js";
import Email from "../../utils/email.js";
import pendingUserModel from "../../models/pendingUser/pendingUser.model.js";
import { oauth2client } from "../../config/OAuth/googleOauth.js";
import axios from "axios";

//TOKEN HELPERS
const createAccessToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "24h" }); //24hour
};

const createRefreshToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, { expiresIn: "7d" }); // 7 days
};

const generateReferralCode = async () => {
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code;
  let exists;
  do {
    code = Array.from({ length: 8 }, () =>
      characters.charAt(Math.floor(Math.random() * characters.length))
    ).join("");
    exists = await userModel.findOne({ referralCode: code });
    if (exists) {
      res
        .status(500)
        .json({ success: false, message: "The referalcode must be unique" });
    }
  } while (exists);

  return code;
};

//USER REGISTRATION
const userRegister = async (req, res) => {
  try {
    const { email } = req?.body  || {};

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Provide all required fields",
      });
    }

    const normalizedEmail = email?.trim().toLowerCase();

    // Remove old OTPs
    await pendingUserModel.deleteMany({ email: normalizedEmail });
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = await bcrypt.hash(otp, 10);
    const pendingUser = await pendingUserModel.create({
      email: normalizedEmail,
      otp: hashedOtp,
    });
    const result = { email: pendingUser?.email };

    const emailP = new Email(pendingUser);
    await emailP.sendOtp(otp);

    res.status(201).json({
      success: true,
      pendingUser: result,
      message: "User registered, OTP sent for verification",
    });
  } catch (error) {
    console.error("Error in userRegister:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const verifyOtp = async (req, res) => {
  try {
    let { email, otp } = req?.body || {};
    
    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }
    email = email?.trim().toLowerCase();
    otp=otp.toString();

    // Find the user
    const pendingUser = await pendingUserModel.findOne({
      email: email,
      isUsed: false,
    });
    if (!pendingUser) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid or expired OTP" });
    }
    const OTP = pendingUser?.otp;
    const isMatch = await bcrypt.compare(otp, OTP);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }

    if (pendingUser?.isVerified) {
      return res
        .status(400)
        .json({ success: false, message: "User already verified" });
    }

    // Mark OTP as used
    pendingUser.isUsed = true;
    pendingUser.isVerified = true;
    await pendingUser.save();

    // ADD new user
    const referralCode = await generateReferralCode();
    const userData = new userModel({
      email,
      referralCode,
      isVerified: true,
    });
    const user = await userData.save();

    //sending email
    const emailP = new Email(user);
    emailP.sendWelcome();

    return res.status(200).json({
      success: true,
      user,
      message: "Email verified successfully",
    });
  } catch (error) {
    console.error("Error in verifyOtp:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const addPassword = async (req, res) => {
  try {
    let { userId, password, referredBy } = req?.body || {};
    console.log("userId =", userId);
    if (!userId || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Please enter the credentials" });
    }

    // Validate referredBy
    if (referredBy) {
      const refUser = await userModel.findOne({ referralCode: referredBy });
      if (!refUser) referredBy = null;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    let user = await userModel
      .findByIdAndUpdate(
        userId,
        {
          password: hashedPassword,
          referredBy,
        },
        { new: true }
      )
      .lean();

    const refreshToken = createRefreshToken(user?._id);

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    delete user?.password;
    delete user?.__v;
    delete user?.updatedAt;
    delete user?.createdAt;
    delete user?.createdBy;
    delete user?.updatedBy;

    const accessToken = createAccessToken(user);
    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });
    delete user?._id;
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "User not found" });
    }
    return res.status(200).json({
      success: true,
      user,
      refreshToken,
      message: "Registration is complete",
    });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

//  USER LOGIN
const userLogin = async (req, res) => {
  let { email, password } = req?.body  || {};
  email=email=email?.trim().toLowerCase();
  try {
    let user = await userModel.findOne({ email }).select("+password");
    console.log(user);
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "No user with this email" });
    }
    const isMatch = bcrypt.compare(password, user?.password);
    if (!isMatch) {
      return res
        .status(400)
        .json({ success: false, message: "Password incorrect" });
    }
    const refreshToken = createRefreshToken(user?._id);
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    user.refreshToken = refreshToken;
    user.save();
    user.toObject();
    delete user?.password;
    delete user?.__v;
    delete user?.updatedAt;
    delete user?.createdAt;
    delete user?.createdBy;
    delete user?.updatedBy;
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
      message: "User logged in successfully",
      refreshToken,
      user,
    });
  } catch (err) {
    console.error("Error in userLogin:", err);
    return res
      .status(500)
      .json({ success: false, message: "Problem occurred in login" });
  }
};
const logoutUser = async (req, res) => {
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

const forgotPassword = async (req, res) => {
  try {
    let { email } = req?.body || {};
    email=email?.trim().toLowerCase();
    const user = await userModel.findOne({ email });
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

const verifyForgotOtp = async (req, res) => {
  try {
    let { email, otp } = req?.body || {};
    otp=otp.toString();
    const employe = await userModel.findOne({ email });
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
const addNewPassword = async (req, res) => {
  try {
    let { email, password } = req?.body || {};

    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Please enter the credentials" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    let user = await userModel.findOneAndUpdate(
      { email },
      {
        password: hashedPassword,
      },
      { new: true }
    );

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
    user.updatedBy = user?._id;
    user.refreshToken = refreshToken;
    user.save();

    user.toObject();
    delete user?.password;
    delete user?.__v;
    delete user?.updatedAt;
    delete user?.createdAt;
    delete user?.createdBy;
    delete user?.updatedBy;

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

// GOOGLE AUTHENTICATION
const googleLogin = async (req, res) => {
  try {
    const { code } = req?.query;
    console.log("code :", code);

    const googleRes = await oauth2client?.getToken(code);
    oauth2client.setCredentials(googleRes?.tokens);
    console.log("googleRes :", googleRes);

    const userRes = await axios.get(
      `https://www.googleapis.com/oauth2/v1/userinfo?alt=json&access_token=${googleRes?.tokens?.access_token}`
    );
    const { email, name, picture } = userRes?.data;
    let user = await userModel.findOne({ email });
    if (!user) {
      user = await userModel.create({ email, name, image: picture});
      console.log(user);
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
    delete user?.__v;
    delete user?.updatedAt;
    delete user?.createdAt;
    delete user?.createdBy;
    delete user?.updatedBy;
    const accessToken = createAccessToken(user);
    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });
    delete user?._id;
    res.status(201).json({
      success: true,
      user,
      message: "Login successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// REFRESH TOKEN
const refreshAccessToken = async (req, res) => {
  try {
    const token =
      req?.cookies?.refreshToken ||
      req?.query?.refreshToken ||
      req?.body?.refreshToken   || {};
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
      const user = await userModel.findById({ userId }).lean();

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
    return res.status(500).json({ success: false, message: error.message });
  }
};

export {
  userRegister,
  verifyOtp,
  userLogin,
  addPassword,
  logoutUser,
  refreshAccessToken,
  forgotPassword,
  verifyForgotOtp,
  addNewPassword,
  googleLogin,
};
