// models/Schema.ts
import { Schema as MongooseSchema, model } from "mongoose";

const OfferSchema = new MongooseSchema(
  {
    distributorId: { type: MongooseSchema.Types.ObjectId, ref: "Distributor", required: true },

    buyProductId: { type: MongooseSchema.Types.ObjectId, ref: "Product", required: true },

    buyQtyBoxes: { type: Number, default: 0 },
    buyQtyPieces: { type: Number, default: 0 },

    freeProductId: { type: MongooseSchema.Types.ObjectId, ref: "Product", required: true }, // 👈 SAME or DIFFERENT product

    freeQtyBoxes: { type: Number, default: 0 },
    freeQtyPieces: { type: Number, default: 0 },

    isActive: { type: Boolean, default: true },
    validFrom: { type: Date },
    validTo: { type: Date },
  },
  { timestamps: true }
);

export const SchemaOffer = model("SchemaOffer", OfferSchema);
