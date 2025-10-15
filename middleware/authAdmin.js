import jwt from "jsonwebtoken";
import employeModel from "../models/employe/employe.model.js";

const authAdmin = async (req, res, next) => {
  try {
    const authHeader = req.cookies?.accessToken ||req.headers["authorization"];
    console.log("auth header", authHeader);
    if (!authHeader) {
      return res.status(401).json({ success: false, message: "No token provided" });
    }

    const token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : authHeader;

    if (!token) {
      return res.status(401).json({ success: false, message: "Token missing" })
    }
    
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("decoded ",decoded);
    
    req.user = { id: decoded.id?._id };

    console.log(decoded.id?._id);

    // Find user
    const user = await employeModel.findById(decoded.id?._id).populate("role", "role");
    
    if (!user) {
      return res.status(401).json({ success: false, message: "User not found" });
    }
    
    console.log("role",user.role.role)
    if (user.role.role !== "admin") {
      return res.status(403).json({ success: false, message: "Forbidden: Admins only" });
    }
    console.log("hie next")
    next();
  } catch (error) {
    console.error("AuthAdmin Error:", error.message);
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
};

export default authAdmin;
