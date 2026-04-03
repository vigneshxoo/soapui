// Controllors/combineorderControllor/OrderViewControl.ts
import { Request, Response } from "express";
import { Order } from "../../models/Order";

export const getOrders = async (req: Request, res: Response) => {
    try {
        const { distributorId, retailerId, deliveryStatus, page = 1, limit = 10 } = req.query;

        if (!distributorId) {
            return res.status(400).json({ success: false, message: "distributorId is required" });
        }

        const filter: any = { distributorId };
        if (retailerId) filter.retailerId = retailerId;
        if (deliveryStatus) filter.deliveryStatus = deliveryStatus;

        const skip = (Number(page) - 1) * Number(limit);

        const list = await Order.find(filter)
            .populate("retailerId")
            .populate("takenByEmployeeId")
            .sort({ orderDateTime: -1 })
            .skip(skip)
            .limit(Number(limit));

        const total = await Order.countDocuments(filter);

        res.status(200).json({
            success: true,
            data: list,
            pagination: {
                total,
                page: Number(page),
                limit: Number(limit),
                pages: Math.ceil(total / Number(limit)),
            },
        });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const getOrderById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const order = await Order.findById(id)
            .populate("retailerId")
            .populate("takenByEmployeeId");

        if (!order) return res.status(404).json({ success: false, message: "Order not found" });

        res.status(200).json({ success: true, data: order });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};
