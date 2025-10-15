import jwt from "jsonwebtoken";

const authUser = async (req, res, next) => {
  console.log("Hello from auth ");
  const authHeader = req.headers["authorization"] || req.cookies.accessToken 
  if (!authHeader) return res.status(401).json({ msg: "No token provided" });

  try {
    const authHeader = req.headers['authorization'] || req.cookies.accessToken; 
    console.log("authHeader",authHeader)
    if (!authHeader) {
      return res.status(401).json({ success: false, message: "Unauthorized User" });
    }
    const token = authHeader.split(" ")[1] || authHeader;
    console.log("token",token)
    if (!token) {
      return res.status(401).json({ success: false, message: "Token missing" });
    }

    // Verify token
    const token_decode = jwt.verify(token, process.env.JWT_SECRET);
    console.log("token-decode",token_decode)

    console.log(token_decode?.id?._id);
    req.user = { id: token_decode?.id?._id };
    console.log("move into ");
    next();
  } catch (error) {
    console.log("auth error", error.message);
    return res.status(401).json({ success: false, message: error.message });
  }
};

export default authUser;
