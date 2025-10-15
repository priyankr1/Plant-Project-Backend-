import express from "express";
import { 
  googleLogin,
  logoutUser,
  refreshAccessToken,
  userLogin, 
  userRegister, 
  verifyOtp
} from "../../controllers/auth/auth.controller.js";
import { validateUser } from "../../middleware/validators/userValidator.js";
import { addPassword } from "../../controllers/auth/auth.controller.js";
import { authValidator } from "../../middleware/validators/authValidator.js";
import passport from "passport";

const authRouter = express.Router();

// User Registration
authRouter.post("/register",authValidator, userRegister);

// Otp verfication
authRouter.post("/verify-otp",verifyOtp)

//addPassword
authRouter.post('/add-pass',validateUser,addPassword)

// User Login
authRouter.post("/login", userLogin);

//User Logout
authRouter.post("/logout",logoutUser)

//create access token
authRouter.post('/refres', refreshAccessToken)


// Routes
authRouter.get("/google-auth", (req, res) => {
  const url = oauth2client.generateAuthUrl({
    access_type: "offline",
    scope: [
      "https://www.googleapis.com/auth/userinfo.email",
      "https://www.googleapis.com/auth/userinfo.profile",
    ],
  });
  res.redirect(url); // redirect user to Google login
});

authRouter.get("/google/callback", googleLogin); // handle callback manually

export { authRouter };
