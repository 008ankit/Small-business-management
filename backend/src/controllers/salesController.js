import mongoose from "mongoose";
import Sale from "../models/Sale.js";
import Product from "../models/Product.js";
import Customer from "../models/Customer.js";

// Get all sales
export const getSales = async (req, res) => {
  try {
    const sales = await Sale.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: sales.length,
      data: sales,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get a single sale
export const getSaleById = async (req, res) => {
  try {
    const sale = await Sale.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!sale) {
      return res.status(404).json({
        success: false,
        message: "Sale not found",
      });
    }

    res.status(200).json({
      success: true,
      data: sale,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Create a sale
export const createSale = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { customerId, productId, quantity } = req.body;

    const saleQuantity = Number(quantity);

    if (!productId || !Number.isInteger(saleQuantity) || saleQuantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Valid product and quantity are required.",
      });
    }

    let createdSale;

    await session.withTransaction(async () => {
      let customer = null;
      let customerName = "Walk-in Customer";

      // Verify that the customer belongs to this user
      if (customerId) {
        customer = await Customer.findOne({
          _id: customerId,
          user: req.user._id,
        }).session(session);

        if (!customer) {
          throw new Error("Customer not found.");
        }

        customerName = customer.name;
      }

      // Reduce stock only from this user's products
      const product = await Product.findOneAndUpdate(
        {
          _id: productId,
          user: req.user._id,
          quantity: { $gte: saleQuantity },
        },
        {
          $inc: { quantity: -saleQuantity },
        },
        {
          returnDocument: "after",
          session,
        },
      );

      if (!product) {
        throw new Error("Product not found or insufficient stock.");
      }

      const subtotal = product.price * saleQuantity;

      const saleData = {
        user: req.user._id,
        invoiceNumber: `SALE-${Date.now()}`,
        customer: customer ? customer._id : null,
        customerName,
        items: [
          {
            product: product._id,
            productName: product.name,
            quantity: saleQuantity,
            price: product.price,
            subtotal,
          },
        ],
        totalAmount: subtotal,
        paymentMethod: "Cash",
        saleDate: new Date(),
        status: "Completed",
      };

      const sales = await Sale.create([saleData], { session });

      createdSale = sales[0];
    });

    res.status(201).json({
      success: true,
      message: "Sale created successfully",
      data: createdSale,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  } finally {
    await session.endSession();
  }
};

export default createSale;
