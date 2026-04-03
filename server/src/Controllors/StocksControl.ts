// src/controllers/stock.controller.ts
import { Request, Response } from "express";
import { Stock } from "../models/Stock";



const fetchstockUpadte = async (distributorId: string, productId: string) => {
    const stock = await Stock.findOne({ distributorId, productId, howmanyboxes: 1, howmanypieces: 1 }).sort({ updatedAt: -1 });
    if (!stock) return 0;
    return stock.availableBoxes + stock.availablePieces > 0 ? 1 : 0;
}



export const createOrUpdateStock = async (req: Request, res: Response) => {
    try {
        const { distributorId, productId, availableBoxes, availablePieces } = req.body;

        if (!distributorId || !productId) {
            return res.status(400).json({ success: false, message: "Required fields missing" });
        }

        const stock = await Stock.findOneAndUpdate(
            { distributorId, productId },
            { availableBoxes, availablePieces, updatedAt: new Date() },
            { upsert: true, new: true }
        );

        res.status(201).json({ success: true, data: stock });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const getStocks = async (req: Request, res: Response) => {
    try {
        const { distributorId, productId } = req.query;
        const filter: any = {};
        if (distributorId) filter.distributorId = distributorId as string;
        if (productId) filter.productId = productId as string;

        const list = await Stock.find(filter).populate("productId");
        res.json({ success: true, data: list });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const getStockByProduct = async (req: Request, res: Response) => {
    try {
        const stock = await Stock.findOne({ productId: req.params.productId as string }).populate("productId");
        if (!stock) return res.status(404).json({ success: false, message: "Stock not found" });
        res.json({ success: true, data: stock });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};
