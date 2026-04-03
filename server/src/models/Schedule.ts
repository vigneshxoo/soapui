// models/Schedule.ts
import { Schema, model } from "mongoose";

const ScheduleSchema = new Schema({
    distributorId: { type: Schema.Types.ObjectId, ref: "Distributor", required: true },
    unitId: { type: Schema.Types.ObjectId, ref: "Unit", required: true },
    date: { type: Date, required: true }, // Format: YYYY-MM-DD
    salesEmployeeId: { type: Schema.Types.ObjectId, ref: "Employee" },
    deliveryEmployeeId: { type: Schema.Types.ObjectId, ref: "Employee" },
    createdAt: { type: Date, default: Date.now },
});

// Ensure a distributor only has one schedule for a unit on a given date
ScheduleSchema.index({ unitId: 1, date: 1 }, { unique: true });

export const Schedule = model("Schedule", ScheduleSchema);
