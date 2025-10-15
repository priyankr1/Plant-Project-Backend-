import { body, validationResult } from "express-validator";

export const validateVendor = [
  body("vendorName")
    .trim()
    .notEmpty()
    .withMessage("Vendor name is required.")
    .isLength({ min: 2 })
    .withMessage("Vendor name must be at least 2 characters long."),

  body("vendorEmail")
    .trim()
    .notEmpty()
    .withMessage("Vendor email is required.")
    .isEmail()
    .withMessage("Invalid email format.")
    .normalizeEmail(),

  body("vendorPhone")
    .trim()
    .notEmpty()
    .withMessage("Vendor phone is required.")
    .isMobilePhone()
    .withMessage("Invalid phone number."),

  body("GSTNumber")
    .trim()
    .notEmpty()
    .withMessage("GST number is required.")
    .isLength({ min: 15, max: 15 })
    .withMessage("GST number must be 15 characters long."),

  body("address").trim().notEmpty().withMessage("Address is required."),

  body("city").trim().notEmpty().withMessage("City is required."),

  body("state").trim().notEmpty().withMessage("State is required."),

  body("dueAmount")
    .optional()
    .isNumeric()
    .withMessage("Due amount must be a number.")
    .custom((value) => value >= 0)
    .withMessage("Due amount cannot be negative."),

  body("isBlocked")
    .optional()
    .isBoolean()
    .withMessage("isBlocked must be true or false."),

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
