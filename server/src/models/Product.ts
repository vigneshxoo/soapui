// models/Product.ts
import { Schema, model } from "mongoose";

const ProductSchema = new Schema({
  distributorId: { type: Schema.Types.ObjectId, ref: "Distributor", required: true },
  division: { type: String, required: true }, // Nature, Power Soap
  itemCode: { type: Number, unique: true },
  name: { type: String, required: true },
  grams: String,
  pcsPerBox: Number,
  mrp: Number,
  netPrice: Number,
  imageUrl: String,
  createdAt: { type: Date, default: Date.now },
});

export const Product = model("Product", ProductSchema);
