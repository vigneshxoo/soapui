// src/controllers/product.controller.ts
import { Request, Response } from "express";
import { Product } from "../models/Product";
import { Distributor } from "../models/Distributor";

export const createProduct = async (req: Request, res: Response) => {
    try {
        const {
            distributorId,
            division,
            itemCode,
            name,
            grams,
            pcsPerBox,
            mrp,    
            netPrice,
            imageUrl,
        } = req.body;

        if (!distributorId || !division || !name || !grams || !pcsPerBox || !mrp || !netPrice || !imageUrl) {
            return res.status(400).json({ success: false, message: "Required fields missing" });
        }
        if (distributorId) {
            const checkDistributor = await Distributor.findById(distributorId);
            if (!checkDistributor) {
                return res.status(404).json({ success: false, message: "Distributor not found" });
            }
        }
        const lastProduct = await Product.findOne().sort({ createdAt: -1 });
        const nextAutoCode = (lastProduct?.itemCode ?? 0) + 1;
        const finalProductCode = nextAutoCode;

        const product = await Product.create({
            distributorId,
            division,
            itemCode: finalProductCode,
            name,
            grams,
            pcsPerBox,
            mrp,
            netPrice,
            imageUrl,
        });

        res.status(201).json({ success: true, data: product });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const getProducts = async (req: Request, res: Response) => {
    try {
        const { distributorId, division, page = 1, limit = 10 } = req.query;
        const filter: any = {};
        if (distributorId) filter.distributorId = distributorId;
        if (division) filter.division = division;

        const skip = (Number(page) - 1) * Number(limit);

        const list = await Product.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit));

        const total = await Product.countDocuments(filter);

        res.json({
            success: true,
            data: list,
            pagination: {
                total,
                page: Number(page),
                limit: Number(limit),
                pages: Math.ceil(total / Number(limit)),
            },
        });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const getProductById = async (req: Request, res: Response) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ success: false, message: "Product not found" });
        res.json({ success: true, data: product });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};
