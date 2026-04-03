// src/models/Order.ts
import { Schema, model } from "mongoose";

const OrderSchema = new Schema(
    {
        distributorId: { type: Schema.Types.ObjectId, ref: "Distributor", required: true },
        retailerId: { type: Schema.Types.ObjectId, ref: "Retailer", required: true },

        orderType: {
            type: String,
            enum: ["sales", "van", "retailer"],
            required: true,
        },

        takenByEmployeeId: {
            type: Schema.Types.ObjectId,
            ref: "Employee",
            default: null,
        },

        totalAmount: { type: Number, required: true },
        paidAmount: { type: Number, default: 0 },
        outstandingAmount: { type: Number, default: 0 },

        deliveryStatus: {
            type: String,
            enum: ["pending", "delivered", "cancelled", "partial paid"],
            default: "pending",
        },

        orderDateTime: { type: Date, default: Date.now },
        deliveredAt: { type: Date },
    },
    { timestamps: true }
);

OrderSchema.index({ distributorId: 1, orderDateTime: -1 });
OrderSchema.index({ retailerId: 1 });

export const Order = model("Order", OrderSchema);
