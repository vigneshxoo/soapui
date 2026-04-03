import { Request, Response } from "express";
import { Distributor } from "../models/Distributor";

export const createDistributor = async (req: Request, res: Response) => {
    try {
        console.log("call distributor");
        const { name, area, email, phone } = req.body;
        if (!name || !area || !email || !phone) {
            return res.status(400).json({ message: "All fields are required" });
        }
        const distributor = new Distributor({
            name,
            area,
            email,
            phone,
            status: "Active",
        });
        await distributor.save();
        res.status(201).json(distributor);
    } catch (error) {
        res.status(500).json({ message: "Error creating distributor", error });
    }
};

export const getDistributor = async (req: Request, res: Response) => {
    try {
        const distributor = await Distributor.find().sort({ createdAt: -1 });
        res.status(200).json(distributor);
    } catch (error) {
        res.status(500).json({ message: "Error getting distributor", error });
    }
};

export const getDistributorById = async (req: Request, res: Response) => {
    try {
        const distributor = await Distributor.findById(req.params.id);
        res.status(200).json(distributor);
    } catch (error) {
        res.status(500).json({ message: "Error getting distributor", error });
    }
};