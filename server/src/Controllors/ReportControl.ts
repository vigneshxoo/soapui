// Controllors/ReportControl.ts
import { Request, Response } from "express";
import { Order } from "../models/Order";
import { OrderItem } from "../models/Orderitem";
import mongoose from "mongoose";

export const getDailySummary = async (req: Request, res: Response) => {
    try {
        const { distributorId, date } = req.query;
        if (!distributorId || !date) {
            return res.status(400).json({ success: false, message: "distributorId and date are required" });
        }

        const startOfDay = new Date(date as string);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date as string);
        endOfDay.setHours(23, 59, 59, 999);

        const summary = await Order.aggregate([
            {
                $match: {
                    distributorId: new mongoose.Types.ObjectId(distributorId as string),
                    orderDateTime: { $gte: startOfDay, $lte: endOfDay },
                },
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$totalAmount" },
                    totalPaid: { $sum: "$paidAmount" },
                    totalOutstanding: { $sum: "$outstandingAmount" },
                    orderCount: { $sum: 1 },
                },
            },
        ]);

        res.status(200).json({ success: true, data: summary[0] || { totalRevenue: 0, totalPaid: 0, totalOutstanding: 0, orderCount: 0 } });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const getSKUWiseSales = async (req: Request, res: Response) => {
    try {
        const { distributorId, date } = req.query;
        if (!distributorId || !date) {
            return res.status(400).json({ success: false, message: "distributorId and date are required" });
        }

        const startOfDay = new Date(date as string);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date as string);
        endOfDay.setHours(23, 59, 59, 999);

        const sales = await OrderItem.aggregate([
            {
                $lookup: {
                    from: "orders",
                    localField: "orderId",
                    foreignField: "_id",
                    as: "orderData",
                },
            },
            { $unwind: "$orderData" },
            {
                $match: {
                    "orderData.distributorId": new mongoose.Types.ObjectId(distributorId as string),
                    "orderData.orderDateTime": { $gte: startOfDay, $lte: endOfDay },
                },
            },
            {
                $lookup: {
                    from: "products",
                    localField: "productId",
                    foreignField: "_id",
                    as: "productData",
                },
            },
            { $unwind: "$productData" },
            {
                $group: {
                    _id: "$productId",
                    productName: { $first: "$productData.name" },
                    totalBoxes: { $sum: "$qtyBoxes" },
                    totalPieces: { $sum: "$qtyPieces" },
                    totalAmount: {
                        $sum: {
                            $add: [
                                { $multiply: ["$qtyBoxes", "$price"] }, // assuming price is box price or handled appropriately
                                { $multiply: ["$qtyPieces", { $divide: ["$price", 1] }] } // Simplified, ideally we have piece price
                            ],
                        },
                    },
                },
            },
        ]);

        res.status(200).json({ success: true, data: sales });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const getEmployeeProductivity = async (req: Request, res: Response) => {
    try {
        const { distributorId, date } = req.query;
        if (!distributorId || !date) {
            return res.status(400).json({ success: false, message: "distributorId and date are required" });
        }

        const startOfDay = new Date(date as string);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date as string);
        endOfDay.setHours(23, 59, 59, 999);

        const productivity = await Order.aggregate([
            {
                $match: {
                    distributorId: new mongoose.Types.ObjectId(distributorId as string),
                    orderDateTime: { $gte: startOfDay, $lte: endOfDay },
                    takenByEmployeeId: { $ne: null },
                },
            },
            {
                $lookup: {
                    from: "employees",
                    localField: "takenByEmployeeId",
                    foreignField: "_id",
                    as: "employeeData",
                },
            },
            { $unwind: "$employeeData" },
            {
                $group: {
                    _id: "$takenByEmployeeId",
                    employeeName: { $first: "$employeeData.name" },
                    orderCount: { $sum: 1 },
                    totalRevenue: { $sum: "$totalAmount" },
                },
            },
        ]);

        res.status(200).json({ success: true, data: productivity });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};
