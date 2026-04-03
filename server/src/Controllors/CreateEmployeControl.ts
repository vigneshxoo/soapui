import { Request, Response } from "express";
import { Employee } from "../models/Employee";
import { Distributor } from "../models/Distributor";
export const createEmployee = async (req: Request, res: Response) => {
    try {
        console.log(req.body);
        const { distributorId, name, department, mobile, email, joiningDate, dob, address } = req.body;
        if (!name || !department || !mobile || !email || !joiningDate || !dob || !address) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const checkDistributor = await Distributor.findById(distributorId);
        if (!checkDistributor) {
            return res.status(404).json({ message: "Distributor not found" });
        }

        const lastEmployee = await Employee.findOne().sort({ createdAt: -1 });
        const nextAutoCode = (lastEmployee?.employeeCode ?? 0) + 1;
        const finalEmployeeCode = nextAutoCode;

        const checkExisting = await Employee.findOne({ employeeCode: finalEmployeeCode });
        if (checkExisting) {
            return res.status(400).json({ message: "Employee code already exists" });
        }

        const employee = new Employee({
            distributorId,
            employeeCode: finalEmployeeCode,
            name,
            department,
            mobile,
            email,
            joiningDate,
            dob,
            address,
        });
        console.log(employee);
        await employee.save();
        res.status(201).json(employee);
    } catch (error) {
        res.status(500).json({ message: "Error creating employee", error });
    }
};


export const getEmployees = async (req: Request, res: Response) => {
    try {
        const { distributorId } = req.query;

        const filter: any = {};
        if (distributorId) filter.distributorId = distributorId;
        console.log(filter);

        if (!distributorId) {
            return res.status(400).json({ message: "Distributor ID is required" });
        }

        const list = await Employee.find(filter).sort({ createdAt: -1 });
        res.json({ success: true, data: list });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const getEmployeeById = async (req: Request, res: Response) => {
    try {
        const emp = await Employee.findById(req.params.id);
        if (!emp) return res.status(404).json({ success: false, message: "Employee not found" });
        res.json({ success: true, data: emp });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};