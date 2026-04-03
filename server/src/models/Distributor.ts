// models/Distributor.ts
import { Schema, model } from "mongoose";

const DistributorSchema = new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    area: { type: String },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
    createdAt: { type: Date, default: Date.now },
});

export const Distributor = model("Distributor", DistributorSchema);
