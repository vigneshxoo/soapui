// src/controllers/schema.controller.ts
import { Request, Response } from "express";
import { SchemaOffer } from "../../models/offerschema";
export const createSchema = async (req: Request, res: Response) => {
    try {
        const {
            distributorId,
            productId,
            buyQtyBoxes,
            freeQtyBoxes,
            buyQtyPieces,
            freeQtyPieces,
            validFrom,
            validTo,
            buyProductId,
            freeProductId
        } = req.body;

        if (!distributorId || !productId) {
            return res.status(400).json({ success: false, message: "Required fields missing" });
        }

        const schema = await SchemaOffer.create({
            distributorId,
            buyProductId,
            freeProductId,
            buyQtyBoxes,
            freeQtyBoxes,
            buyQtyPieces,
            freeQtyPieces,
            validFrom,
            validTo,
            isActive: true,
        });

        res.status(201).json({ success: true, data: schema });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const getSchemas = async (req: Request, res: Response) => {
    try {
        const { distributorId } = req.query;
        const filter: any = {};
        if (distributorId) filter.distributorId = distributorId;

        const list = await SchemaOffer.find(filter).populate("productId");
        res.json({ success: true, data: list });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};
