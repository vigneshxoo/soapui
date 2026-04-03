// src/models/OrderItem.ts
import { Schema, model } from "mongoose";

const OrderItemSchema = new Schema(
  {
    orderId: { type: Schema.Types.ObjectId, ref: "companyOrder", required: true },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },

    qtyBoxes: { type: Number, default: 0 },
    qtyPieces: { type: Number, default: 0 },

    price: { type: Number, required: true }, // unit price (box or piece)
    isFreeItem: { type: Boolean, default: false }, // schema free item support
  },
  { timestamps: true }
);

export const CompanyOrderItem = model("companyOrderItem", OrderItemSchema);
