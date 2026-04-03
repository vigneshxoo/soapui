// models/Stock.ts
import { Schema, model } from "mongoose";

const StockSchema = new Schema({
  distributorId: { type: Schema.Types.ObjectId, ref: "Distributor", required: true },
  productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
  availableBoxes: { type: Number, default: 0 },
  availablePieces: { type: Number, default: 0 },
  updatedAt: { type: Date, default: Date.now },
});

StockSchema.index({ distributorId: 1, productId: 1 });

export const Stock = model("Stock", StockSchema);
