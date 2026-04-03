// src/controllers/retailer.controller.ts
import { Request, Response } from "express";
import { Retailer } from "../models/Retailer";
import { Distributor } from "../models/Distributor";
export const createRetailer = async (req: Request, res: Response) => {
    try {
        const {
            distributorId,
            shopName,
            shopType,
            mobile,
            contactPerson,
            address,
        } = req.body;

        if (!distributorId || !shopName) {
            return res.status(400).json({ success: false, message: "Required fields missing" });

        }

        const checkDistributor = await Distributor.findById(distributorId);
        if (!checkDistributor) {
            return res.status(404).json({ success: false, message: "Distributor not found" });
        }

        const lastRetailer = await Retailer.findOne().sort({ createdAt: -1 });
        const nextAutoCode = (lastRetailer?.retailerCode ?? 0) + 1;
        const finalRetailerCode = nextAutoCode;

        const retailer = await Retailer.create({
            distributorId,
            retailerCode: finalRetailerCode,
            shopName,
            shopType,
            mobile,
            contactPerson,
            address,
            status: "pending",
        });

        res.status(201).json({ success: true, data: retailer });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const getRetailers = async (req: Request, res: Response) => {
    try {
        const { distributorId, status, page = 1, limit = 10 } = req.query;
        console.log(distributorId, status);
        if (!distributorId) {
            return res.status(400).json({ success: false, message: "Distributor ID is required" });
        }

        const filter: any = {};
        if (distributorId) filter.distributorId = distributorId;
        if (status) filter.status = status;

        const skip = (Number(page) - 1) * Number(limit);

        const list = await Retailer.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit));

        const total = await Retailer.countDocuments(filter);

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

export const getRetailerById = async (req: Request, res: Response) => {
    try {
        const retailer = await Retailer.findById(req.params.id);
        if (!retailer) return res.status(404).json({ success: false, message: "Retailer not found" });
        res.json({ success: true, data: retailer });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const approveRetailer = async (req: Request, res: Response) => {
    try {
        const retailer = await Retailer.findByIdAndUpdate(
            req.params.id,
            { status: "approved" },
            { new: true }
        );
        if (!retailer) return res.status(404).json({ success: false, message: "Retailer not found" });
        res.json({ success: true, data: retailer });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const rejectRetailer = async (req: Request, res: Response) => {
    try {
        const retailer = await Retailer.findByIdAndUpdate(
            req.params.id,
            { status: "rejected" },
            { new: true }
        );
        if (!retailer) return res.status(404).json({ success: false, message: "Retailer not found" });
        res.json({ success: true, data: retailer });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};
