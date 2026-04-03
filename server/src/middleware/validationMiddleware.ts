// middleware/validationMiddleware.ts
import { Request, Response, NextFunction } from "express";
const { body, validationResult } = require("express-validator");

export const validateRequest = (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
    }
    next();
};

export const orderValidation = [
    body("distributorId").isMongoId().withMessage("Valid distributorId is required"),
    body("retailerId").isMongoId().withMessage("Valid retailerId is required"),
    body("orderType").isIn(["sales", "van", "retailer"]).withMessage("Invalid order type"),
    body("items").isArray({ min: 1 }).withMessage("At least one item is required"),
    body("items.*.productId").isMongoId().withMessage("Valid product ID required for items"),
];

export const retailerValidation = [
    body("distributorId").isMongoId().withMessage("Valid distributorId is required"),
    body("shopName").notEmpty().withMessage("Shop name is required"),
    body("mobile").isMobilePhone("any").optional(),
];

export const productValidation = [
    body("distributorId").isMongoId().withMessage("Valid distributorId is required"),
    body("name").notEmpty().withMessage("Product name is required"),
    body("mrp").isNumeric().withMessage("MRP must be a number"),
    body("netPrice").isNumeric().withMessage("Net price must be a number"),
];

export const loginValidation = [
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
];
