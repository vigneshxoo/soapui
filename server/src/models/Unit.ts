// models/Unit.ts
import { Schema, model } from "mongoose";

const UnitSchema = new Schema({
    distributorId: { type: Schema.Types.ObjectId, ref: "Distributor", required: true },
    name: { type: String, required: true },
    retailerIds: [{ type: Schema.Types.ObjectId, ref: "Retailer" }],
    createdAt: { type: Date, default: Date.now },
});

export const Unit = model("Unit", UnitSchema);
