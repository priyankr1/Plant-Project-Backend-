import { body, validationResult } from "express-validator";
import mongoose from "mongoose";

const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

export const createInvoiceValidation = [
  body("vendorId")
    .notEmpty().withMessage("vendorId is required")
    .custom(isValidObjectId).withMessage("vendorId must be a valid ObjectId"),

  body("plants")
    .isArray({ min: 1 }).withMessage("plants must be a non-empty array"),

  body("plants.*.plantId")
    .notEmpty().withMessage("plantId is required")
    .custom(isValidObjectId).withMessage("plantId must be a valid ObjectId"),

  body("plants.*.quantity")
    .notEmpty().withMessage("quantity is required")
    .isInt({ min: 1 }).withMessage("quantity must be at least 1"),

  body("plants.*.price")
    .optional()
    .isFloat({ min: 0 }).withMessage("price must be a positive number"),

  body("dueDate")
    .optional()
    .isISO8601().withMessage("dueDate must be a valid date"),

  body("paymentMethod")
    .optional()
    .isIn(["Cash", "Credit Card", "Bank Transfer", "Cheque", "Other"])
    .withMessage("Invalid payment method"),

  body("createdBy")
    .notEmpty().withMessage("createdBy is required")
    .custom(isValidObjectId).withMessage("createdBy must be a valid ObjectId"),

  body("notes")
    .optional()
    .isString().withMessage("notes must be a string"),

  // Custom middleware to send first error only
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const firstError = errors.array()[0];
      return res.status(400).json({ success: false, message: firstError.msg });
    }
    next();
  },
];
