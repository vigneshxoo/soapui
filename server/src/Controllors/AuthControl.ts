// Controllors/AuthControl.ts
import { Request, Response } from "express";
import { User } from "../models/User";
import jwt from "jsonwebtoken";

const generateToken = (id: string) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || "fallback_secret", {
        expiresIn: "30d",
    });
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        const user: any = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            res.json({
                success: true,
                data: {
                    _id: user._id,
                    email: user.email,
                    role: user.role,
                    token: generateToken(user._id),
                },
            });
        } else {
            res.status(401).json({ success: false, message: "Invalid email or password" });
        }
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// Internal/Admin helper to register a new user
export const registerUser = async (req: Request, res: Response) => {
    try {
        const { email, password, role, entityId } = req.body;

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ success: false, message: "User already exists" });
        }

        const user = await User.create({
            email,
            password,
            role,
            entityId: entityId || null,
        });

        res.status(201).json({
            success: true,
            data: {
                _id: user._id,
                email: user.email,
                role: user.role,
                token: generateToken(user._id.toString()),
            },
        });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};
