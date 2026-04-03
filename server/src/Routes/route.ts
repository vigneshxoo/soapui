import express from "express";
import { createDistributor, getDistributor, getDistributorById } from "../Controllors/DistributorControl";
import { createEmployee, getEmployeeById, getEmployees } from "../Controllors/CreateEmployeControl";
import { createRetailer, getRetailerById, getRetailers, approveRetailer, rejectRetailer } from "../Controllors/CreateReatilerControl";
import { createProduct, getProductById, getProducts } from "../Controllors/CreateProductControl";
import { createOrder, } from "../Controllors/combineorderControllor/OrderControllor";
import { createOrUpdateStock, getStocks, getStockByProduct } from "../Controllors/StocksControl";
import { createUnit, getUnits, updateUnit, deleteUnit } from "../Controllors/UnitControl";
import { createOrUpdateSchedule, getSchedulesByDate, deleteSchedule } from "../Controllors/ScheduleControl";
import { getDailySummary, getSKUWiseSales, getEmployeeProductivity } from "../Controllors/ReportControl";
import { cancelOrder, updatePayment } from "../Controllors/combineorderControllor/OrderActionControl";
import { getOrders, getOrderById } from "../Controllors/combineorderControllor/OrderViewControl";
import { CompanyProduct } from "../models/companyOrder/companyProduct";
import { login, registerUser } from "../Controllors/AuthControl";
import { protect, authorize } from "../middleware/authMiddleware";
import { validateRequest, orderValidation, retailerValidation, productValidation, loginValidation } from "../middleware/validationMiddleware";
import { createCompanyProduct, getCompanyProducts, getCompanyProductById } from "../Controllors/Ordertocompany/CreateCompanyProduct";
const router = express.Router();

// AUTH
router.post("/auth/login", loginValidation, validateRequest, login);
router.post("/auth/register", authorize("admin", "distributor"), registerUser);
// router.post("/auth/register", registerUser);
// company product
router.post("/company/product",  createCompanyProduct);
router.get("/company/product", getCompanyProducts);
router.get("/company/product/:id", getCompanyProductById);

// distributor (Admin only)
router.post("/distributor", protect, authorize("admin"), createDistributor);
router.get("/distributor", protect, authorize("admin"), getDistributor);
router.get("/distributor/:id", protect, authorize("admin"), getDistributorById);

// employee
router.post("/employee", protect, authorize("distributor","admin"), createEmployee);
router.get("/employee", protect, authorize("distributor"), getEmployees);
router.get("/employee/:id", protect, authorize("distributor"), getEmployeeById);

// retailer
router.post("/retailer", protect, authorize("distributor", "employee"), retailerValidation, validateRequest, createRetailer);
router.get("/retailer", protect, authorize("distributor", "employee"), getRetailers);

router.get("/retailer/:id", protect, authorize("distributor", "employee"), getRetailerById);
router.put("/retailer/:id/approve", protect, authorize("distributor"), approveRetailer);
router.put("/retailer/:id/reject", protect, authorize("distributor"), rejectRetailer);

// product
router.post("/product", protect, authorize("distributor"), productValidation, validateRequest, createProduct);
router.get("/product", protect, authorize("distributor", "employee"), getProducts);

router.get("/product/:id", protect, authorize("distributor", "employee"), getProductById);

// STOCKS
router.post("/stock", protect, authorize("distributor"), createOrUpdateStock);
router.get("/stock", protect, authorize("distributor", "employee"), getStocks);
router.get("/stock/:productId", protect, authorize("distributor", "employee"), getStockByProduct);

// order
router.post("/order", protect, authorize("distributor", "employee"), orderValidation, validateRequest, createOrder);
router.get("/order", protect, authorize("distributor", "employee"), getOrders);

router.get("/order/:id", protect, authorize("distributor", "employee"), getOrderById);
router.put("/order/:id/cancel", protect, authorize("distributor"), cancelOrder);
router.put("/order/:id/payment", protect, authorize("distributor"), updatePayment);


// UNIT
router.post("/unit", protect, authorize("distributor"), createUnit);
router.get("/unit", protect, authorize("distributor"), getUnits);
router.put("/unit/:id", protect, authorize("distributor"), updateUnit);
router.delete("/unit/:id", protect, authorize("distributor"), deleteUnit);

// SCHEDULE
router.post("/schedule", protect, authorize("distributor"), createOrUpdateSchedule);
router.get("/schedule", protect, authorize("distributor", "employee"), getSchedulesByDate);
router.delete("/schedule/:id", protect, authorize("distributor"), deleteSchedule);

// REPORT
router.get("/report/daily-summary", protect, authorize("distributor"), getDailySummary);
router.get("/report/sku-wise", protect, authorize("distributor"), getSKUWiseSales);
router.get("/report/employee-productivity", protect, authorize("distributor"), getEmployeeProductivity);

export default router;


