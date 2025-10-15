import { body,param, validationResult } from "express-validator";

// Validator for adding a plant to wishlist
export const addToWishlistValidator = [
  body("plantId")
    .trim()
    .notEmpty()
    .withMessage("Plant ID is required")
    .isMongoId()
    .withMessage("Invalid Plant ID"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res
        .status(400)
        .json({ success: false, message: errors.array()[0].msg });
    }
    next();
  },
];

// Validator for removing a plant from wishlist
export const removeFromWishlistValidator = [
  param("wishlistId")
    .trim()
    .notEmpty()
    .withMessage("Wishlist ID is required")
    .isMongoId()
    .withMessage("Invalid Wishlist ID"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res
        .status(400)
        .json({ success: false, message: errors.array()[0].msg });
    }
    next();
  },
];
