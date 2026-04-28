// src/controllers/product.controller.ts
import { Request, Response } from "express";
import { CompanyProduct } from "../../models/companyOrder/companyProduct";
import { Distributor } from "../../models/Distributor";
import mongoose from "mongoose";

export const createCompanyProduct = async (req: Request, res: Response) => {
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
        const lastProduct = await CompanyProduct.findOne().sort({ createdAt: -1 });
        const nextAutoCode = (lastProduct?.itemCode ?? 0) + 1;
        const finalProductCode = nextAutoCode;

        const product = await CompanyProduct.create({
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


export const getCompanyProducts = async (req: Request, res: Response) => {
    try {
        const { searchQuery, productId, division } = req.query;

        const filter: any = {};

        if (searchQuery) {
            filter.name = { $regex: searchQuery, $options: "i" };
        }

        if (productId && mongoose.Types.ObjectId.isValid(productId as string)) {
            filter._id = new mongoose.Types.ObjectId(productId as string);
        }

        if (division) {
            filter.division = division;
        }

        const data = await CompanyProduct.find(filter).sort({ createdAt: -1 });

        res.json({
            success: true,
            data,
        });
    } catch (err: any) {
        console.error(err);
        res.status(500).json({ success: false, message: err.message });
    }
};


export const getCompanyProductById = async (req: Request, res: Response) => {
    try {
        const product = await CompanyProduct.findById(req.params.id);
        if (!product) return res.status(404).json({ success: false, message: "Product not found" });
        res.json({ success: true, data: product });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};

