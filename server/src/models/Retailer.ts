// models/Retailer.ts
import { Schema, model } from "mongoose";

const RetailerSchema = new Schema({
  distributorId: { type: Schema.Types.ObjectId, ref: "Distributor", required: true },
  retailerCode: { type: Number, unique: true },
  shopName: { type: String, required: true },
  shopType: String,
  mobile: String,
  contactPerson: String,
  address: {
    street: String,
    city: String,
    pincode: String,
  },
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  createdAt: { type: Date, default: Date.now },
});

RetailerSchema.index({ distributorId: 1, retailerCode: 1 });

export const Retailer = model("Retailer", RetailerSchema);
