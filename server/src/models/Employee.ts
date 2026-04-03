// models/Employee.ts
import { Schema, model, Types } from "mongoose";

const EmployeeSchema = new Schema({
  distributorId: { type: Schema.Types.ObjectId, ref: "Distributor", required: true },
  employeeCode: { type: Number, unique: true },
  name: { type: String, required: true },
  department: { type: String, enum: ["Sales", "Delivery"], required: true },
  mobile: String,
  email: String,
  joiningDate: Date,
  dob: Date,
  createdAt: { type: Date, default: Date.now },
});

export const Employee = model("Employee", EmployeeSchema);
