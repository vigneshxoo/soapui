// src/controllers/order.controller.ts
import { Request, Response } from "express";
import { Order } from "../../models/Order";
import { OrderItem } from "../../models/Orderitem";
import { Stock } from "../../models/Stock";
import { Retailer } from "../../models/Retailer";
import { Distributor } from "../../models/Distributor";
import { Employee } from "../../models/Employee";
import { Product } from "../../models/Product";
import { SchemaOffer } from "../../models/offerschema";
export const createOrder = async (req: Request, res: Response) => {
  try {
    const {
      distributorId,
      retailerId,
      orderType,
      takenByEmployeeId,
      items,
      paidAmount = 0,
    } = req.body;

    if (!distributorId || !retailerId || !orderType || !items?.length) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    const distributor = await Distributor.findById(distributorId);
    if (!distributor) return res.status(404).json({ success: false, message: "Distributor not found" });

    const retailer = await Retailer.findById(retailerId);
    if (!retailer) return res.status(404).json({ success: false, message: "Retailer not found" });

    if (orderType !== "retailer") {
      if (!takenByEmployeeId) {
        return res.status(400).json({ success: false, message: "Employee required for sales/van order" });
      }
      const employee = await Employee.findById(takenByEmployeeId);
      if (!employee) return res.status(404).json({ success: false, message: "Employee not found" });
    }

    const productIds = items.map((i: any) => i.productId);
    const products = await Product.find({ _id: { $in: productIds } });

    if (products.length !== productIds.length) {
      return res.status(404).json({ success: false, message: "One or more products not found" });
    }

    const priceMap = new Map(
      products.map((p: any) => [
        p._id.toString(),
        { boxPrice: p.boxPrice || 0, piecePrice: p.piecePrice || 0 },
      ])
    );

    // 1️⃣ Calculate total + check stock
    let totalAmount = 0;

    for (const item of items) {
      const prices = priceMap.get(item.productId);
      if (!prices) return res.status(404).json({ success: false, message: "Product price not found" });

      totalAmount += (prices.boxPrice || 0) * (item.qtyBoxes || 0);
      totalAmount += (prices.piecePrice || 0) * (item.qtyPieces || 0);

      const stock = await Stock.findOne({ distributorId, productId: item.productId });
      if (!stock) return res.status(404).json({ success: false, message: "Stock not found" });

      if (
        (stock.availableBoxes || 0) < (item.qtyBoxes || 0) ||
        (stock.availablePieces || 0) < (item.qtyPieces || 0)
      ) {
        return res.status(400).json({ success: false, message: "Insufficient stock" });
      }
    }

    // 2️⃣ Create Order
    const order = await Order.create({
      distributorId,
      retailerId,
      orderType,
      takenByEmployeeId: orderType === "retailer" ? null : takenByEmployeeId,
      totalAmount,
      paidAmount,
      outstandingAmount: totalAmount - paidAmount,
      deliveryStatus: "pending",
      orderDateTime: new Date(),
    });

    // 3️⃣ Create OrderItems + Apply Schema + Reduce Stock
    for (const item of items) {
      const prices = priceMap.get(item.productId)!;

      // paid item
      await OrderItem.create({
        orderId: order._id,
        productId: item.productId,
        qtyBoxes: item.qtyBoxes || 0,
        qtyPieces: item.qtyPieces || 0,
        price: prices.boxPrice || 0,
        isFreeItem: false,
      });

      // reduce stock for paid item
      await Stock.findOneAndUpdate(
        { distributorId, productId: item.productId },
        {
          $inc: {
            availableBoxes: -(item.qtyBoxes || 0),
            availablePieces: -(item.qtyPieces || 0),
          },
          updatedAt: new Date(),
        }
      );

      const schema = await SchemaOffer.findOne({
        distributorId,
        buyProductId: item.productId,
        isActive: true,
      });

      if (schema) {
        let freeBoxes = 0;
        let freePieces = 0;

        if (schema.buyQtyBoxes && item.qtyBoxes >= schema.buyQtyBoxes) {
          freeBoxes =
            Math.floor(item.qtyBoxes / schema.buyQtyBoxes) * (schema.freeQtyBoxes || 0);
        }

        if (schema.buyQtyPieces && item.qtyPieces >= schema.buyQtyPieces) {
          freePieces =
            Math.floor(item.qtyPieces / schema.buyQtyPieces) * (schema.freeQtyPieces || 0);
        }

        if (freeBoxes || freePieces) {
          await OrderItem.create({
            orderId: order._id,
            productId: schema.freeProductId, // 👈 SAME or DIFFERENT product
            qtyBoxes: freeBoxes,
            qtyPieces: freePieces,
            price: 0,
            isFreeItem: true,       
          });

          // reduce stock for free product also
          await Stock.findOneAndUpdate(
            { distributorId, productId: schema.freeProductId },
            {
              $inc: {
                availableBoxes: -freeBoxes,
                availablePieces: -freePieces,
              },
              updatedAt: new Date(),
            }
          );
        }
      }
    }

    res.status(201).json({ success: true, data: order });

  } catch (err: any) {
    console.error("Create order error:", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};


// export const createOrder = async (req: Request, res: Response) => {
//     try {
//         const {
//             distributorId,
//             retailerId,
//             orderType,
//             takenByEmployeeId,
//             items,
//             paidAmount = 0,
//         } = req.body;

//         if (!distributorId || !retailerId || !orderType || !items?.length) {
//             return res.status(400).json({ success: false, message: "Missing required fields" });
//         }

//         const distributor = await Distributor.findById(distributorId);
//         if (!distributor) return res.status(404).json({ success: false, message: "Distributor not found" });

//         const retailer = await Retailer.findById(retailerId);
//         if (!retailer) return res.status(404).json({ success: false, message: "Retailer not found" });

//         if (orderType !== "retailer") {
//             if (!takenByEmployeeId) {
//                 return res.status(400).json({ success: false, message: "Employee required for sales/van order" });
//             }
//             const employee = await Employee.findById(takenByEmployeeId);
//             if (!employee) return res.status(404).json({ success: false, message: "Employee not found" });
//         }

//         const productIds = items.map((i: any) => i.productId);
//         const products = await Product.find({ _id: { $in: productIds } });

//         if (products.length !== productIds.length) {
//             return res.status(404).json({ success: false, message: "One or more products not found" });
//         }

//         const priceMap = new Map(
//             products.map((p: any) => [
//                 p._id.toString(),
//                 { boxPrice: p.boxPrice || 0, piecePrice: p.piecePrice || 0 },
//             ])
//         );

//         let totalAmount = 0;

//         for (const item of items) {
//             const prices = priceMap.get(item.productId);
//             if (!prices) return res.status(404).json({ success: false, message: "Product price not found" });

//             totalAmount += (prices.boxPrice || 0) * (item.qtyBoxes || 0);
//             totalAmount += (prices.piecePrice || 0) * (item.qtyPieces || 0);

//             const stock = await Stock.findOne({ distributorId, productId: item.productId });
//             if (!stock) return res.status(404).json({ success: false, message: "Stock not found" });

//             if (
//                 (stock.availableBoxes || 0) < (item.qtyBoxes || 0) ||
//                 (stock.availablePieces || 0) < (item.qtyPieces || 0)
//             ) {
//                 return res.status(400).json({ success: false, message: "Insufficient stock" });
//             }
//         }

        

//         const order = await Order.create({
//             distributorId,
//             retailerId,
//             orderType,
//             takenByEmployeeId: orderType === "retailer" ? null : takenByEmployeeId,
//             totalAmount,
//             paidAmount,
//             outstandingAmount: totalAmount - paidAmount,
//             deliveryStatus: "pending",
//             orderDateTime: new Date(),
//         });

//         for (const item of items) {
//             const prices = priceMap.get(item.productId)!;

//             await OrderItem.create({
//                 orderId: order._id,
//                 productId: item.productId,
//                 qtyBoxes: item.qtyBoxes || 0,
//                 qtyPieces: item.qtyPieces || 0,
//                 price: prices.boxPrice || 0,
//             });

//             await Stock.findOneAndUpdate(
//                 { distributorId, productId: item.productId },
//                 {
//                     $inc: {
//                         availableBoxes: -(item.qtyBoxes || 0),
//                         availablePieces: -(item.qtyPieces || 0),
//                     },
//                     updatedAt: new Date(),
//                 }
//             );
//         }

//         res.status(201).json({ success: true, data: order });
//     } catch (err: any) {
//         console.error("Create order error:", err.message);
//         res.status(500).json({ success: false, message: err.message });
//     }
// };


// export const createOrder = async (req: Request, res: Response) => {
//     const session = await mongoose.startSession();
//     session.startTransaction();

//     try {
//         const {
//             distributorId,
//             retailerId,
//             orderType,          // "sales" | "van" | "retailer"
//             takenByEmployeeId, // required for sales/van
//             items,              // [{ productId, qtyBoxes, qtyPieces }]
//             paidAmount = 0,
//         } = req.body;

//         if (!distributorId || !retailerId || !orderType || !items?.length) {
//             return res.status(400).json({ success: false, message: "Missing required fields" });
//         }

//         // ✅ Validate Distributor & Retailer
//         const distributor = await Distributor.findById(distributorId).session(session);
//         if (!distributor) throw new Error("Distributor not found");

//         const retailer = await Retailer.findById(retailerId).session(session);
//         if (!retailer) throw new Error("Retailer not found");

//         // ✅ Validate Employee only for sales/van
//         if (orderType !== "retailer") {
//             if (!takenByEmployeeId) throw new Error("Employee required for sales/van order");
//             const employee = await Employee.findById(takenByEmployeeId).session(session);
//             if (!employee) throw new Error("Employee not found");
//         }

//         // ✅ Fetch products & prices from DB
//         const productIds = items.map((i: any) => i.productId);
//         const products = await Product.find({ _id: { $in: productIds } }).session(session);

//         if (products.length !== productIds.length) {
//             throw new Error("One or more products not found");
//         }

//         const priceMap = new Map(
//             products.map((p: any) => [
//                 p._id.toString(),
//                 { boxPrice: p.boxPrice || 0, piecePrice: p.piecePrice || 0 },
//             ])
//         );

//         // ✅ Calculate total + check stock
//         let totalAmount = 0;

//         for (const item of items) {
//             const prices = priceMap.get(item.productId);
//             if (!prices) throw new Error("Product price not found");

//             const boxTotal = prices.boxPrice * (item.qtyBoxes || 0);
//             const pieceTotal = prices.piecePrice * (item.qtyPieces || 0);
//             totalAmount += boxTotal + pieceTotal;

//             const stock = await Stock.findOne({
//                 distributorId,
//                 productId: item.productId,
//             }).session(session);

//             if (!stock) throw new Error("Stock not found for product");

//             if (
//                 (stock.availableBoxes || 0) < (item.qtyBoxes || 0) ||
//                 (stock.availablePieces || 0) < (item.qtyPieces || 0)
//             ) {
//                 throw new Error("Insufficient stock");
//             }
//         }

//         // ✅ Create Order
//         const [newOrder] = await Order.create(
//             [
//                 {
//                     distributorId,
//                     retailerId,
//                     orderType,
//                     takenByEmployeeId: orderType === "retailer" ? null : takenByEmployeeId,
//                     totalAmount,
//                     paidAmount,
//                     outstandingAmount: totalAmount - paidAmount,
//                     deliveryStatus: "pending",
//                     orderDateTime: new Date(),
//                 },
//             ],
//             { session }
//         );

//         if (!newOrder) {
//             throw new Error("Failed to create order");
//         }

//         // ✅ Create Order Items + Reduce Stock
//         for (const item of items) {
//             const prices = priceMap.get(item.productId)!;

//             await OrderItem.create(
//                 [
//                     {
//                         orderId: newOrder._id,
//                         productId: item.productId,
//                         qtyBoxes: item.qtyBoxes || 0,
//                         qtyPieces: item.qtyPieces || 0,
//                         price: prices.boxPrice, // store box price (optional)
//                     },
//                 ],
//                 { session }
//             );

//             await Stock.findOneAndUpdate(
//                 { distributorId, productId: item.productId },
//                 {
//                     $inc: {
//                         availableBoxes: -(item.qtyBoxes || 0),
//                         availablePieces: -(item.qtyPieces || 0),
//                     },
//                     updatedAt: new Date(),
//                 },
//                 { session }
//             );
//         }

//         await session.commitTransaction();
//         session.endSession();

//         res.status(201).json({ success: true, data: newOrder });
//     } catch (err: any) {
//         await session.abortTransaction();
//         session.endSession();

//         console.error("Create order error:", err.message);
//         res.status(400).json({ success: false, message: err.message });
//     }
// };
