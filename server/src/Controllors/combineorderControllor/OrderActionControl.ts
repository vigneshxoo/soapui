// Controllors/combineorderControllor/OrderActionControl.ts
import { Request, Response } from "express";
import { Order } from "../../models/Order";
import { OrderItem } from "../../models/Orderitem";
import { Stock } from "../../models/Stock";
import mongoose from "mongoose";

export const cancelOrder = async (req: Request, res: Response) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const { id } = req.params;
        const order = await Order.findById(id).session(session);

        if (!order) return res.status(404).json({ success: false, message: "Order not found" });
        if (order.deliveryStatus === "cancelled") {
            return res.status(400).json({ success: false, message: "Order is already cancelled" });
        }

        // Rollback stock
        const items = await OrderItem.find({ orderId: new mongoose.Types.ObjectId(id as string) }).session(session);
        for (const item of items) {
            await Stock.findOneAndUpdate(
                { distributorId: order.distributorId, productId: item.productId },
                {
                    $inc: {
                        availableBoxes: item.qtyBoxes || 0,
                        availablePieces: item.qtyPieces || 0,
                    },
                },
                { session }
            );
        }

        order.deliveryStatus = "cancelled";
        await order.save({ session });

        await session.commitTransaction();
        session.endSession();

        res.status(200).json({ success: true, message: "Order cancelled and stock rolled back" });
    } catch (err: any) {
        await session.abortTransaction();
        session.endSession();
        res.status(500).json({ success: false, message: err.message });
    }
};

export const updatePayment = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { amountPaid } = req.body; // New amount being paid now

        const order = await Order.findById(id);
        if (!order) return res.status(404).json({ success: false, message: "Order not found" });

        const newPaidAmount = (order.paidAmount || 0) + (amountPaid || 0);
        const newOutstanding = order.totalAmount - newPaidAmount;

        order.paidAmount = newPaidAmount;
        order.outstandingAmount = newOutstanding;

        if (newOutstanding <= 0) {
            order.deliveryStatus = "delivered"; // Or another completed status
        } else if (newPaidAmount > 0) {
            order.deliveryStatus = "partial paid";
        }

        await order.save();

        res.status(200).json({ success: true, data: order });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};
