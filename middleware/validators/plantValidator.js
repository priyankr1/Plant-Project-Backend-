import { body, validationResult } from "express-validator";

export const validateAddPlant = [
  body("plantName").
  notEmpty().
  withMessage("Plant name is required"),
  body("details").
  notEmpty().
  withMessage("Plant details are required"),
  body("plantDetails")
    .notEmpty()
    .withMessage("plantDetails JSON is required")
    .custom((value) => {
      try {
        const parsed = JSON.parse(value);
        if (!Array.isArray(parsed)) throw new Error();
        return true;
      } catch {
        throw new Error("plantDetails must be a valid JSON array");
      }
    }),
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
