import { body, validationResult } from "express-validator";

export const validateAddress = async (req, res, next) => {
  await Promise.all([
    body("fullName")
      .notEmpty()
      .withMessage("Full name is required")
      .isLength({ min: 2 })
      .withMessage("Full name must be at least 2 characters")
      .run(req),

    body("phoneNumber")
      .notEmpty()
      .withMessage("Phone number is required")
      .isMobilePhone()
      .withMessage("Invalid phone number")
      .run(req),

    body("alternateNumber")
      .optional()
      .isMobilePhone()
      .withMessage("Invalid alternate phone number")
      .run(req),

    body("street")
      .notEmpty()
      .withMessage("Street is required")
      .run(req),

    body("city")
      .notEmpty()
      .withMessage("City is required")
      .run(req),

    body("state")
      .notEmpty()
      .withMessage("State is required")
      .run(req),

    body("postalCode")
      .notEmpty()
      .withMessage("Postal code is required")
      .isNumeric()
      .withMessage("Postal code must be a number")
      .isLength({ min: 4, max: 6 })
      .withMessage("Postal code must be between 4 to 6 digits")
      .run(req),

    body("landmark")
      .optional()
      .isString()
      .withMessage("Landmark must be a string")
      .run(req),

    body("addressType")
      .optional()
      .isIn(["Home", "Work", "Other"])
      .withMessage("Address type must be Home, Work, or Other")
      .run(req),

    body("isDefault")
      .optional()
      .isBoolean()
      .withMessage("isDefault must be a boolean")
      .run(req),
  ]);

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  next();
};
