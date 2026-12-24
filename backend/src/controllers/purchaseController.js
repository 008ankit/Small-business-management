import mongoose from "mongoose";
import Purchase from "../models/Purchase.js";
import Product from "../models/Product.js";

// Get all purchases
export const getPurchases = async (req, res) => {
  try {
    const purchases = await Purchase.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: purchases.length,
      data: purchases,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get a single purchase
export const getPurchaseById = async (req, res) => {
  try {
    const purchase = await Purchase.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!purchase) {
      return res.status(404).json({
        success: false,
        message: "Purchase not found",
      });
    }

    res.status(200).json({
      success: true,
      data: purchase,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Create a purchase
export const createPurchase = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { supplierName, productId, quantity, purchasePrice } = req.body;

    const purchaseQuantity = Number(quantity);
    const price = Number(purchasePrice);

    if (
      !supplierName?.trim() ||
      !productId ||
      !Number.isInteger(purchaseQuantity) ||
      purchaseQuantity < 1 ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid supplier, product, quantity and price.",
      });
    }

    let createdPurchase;

    await session.withTransaction(async () => {
      // Find only a product owned by this user
      const product = await Product.findOne({
        _id: productId,
        user: req.user._id,
      }).session(session);

      if (!product) {
        throw new Error("Product not found.");
      }

      // Increase stock only for this user's product
      await Product.findOneAndUpdate(
        {
          _id: productId,
          user: req.user._id,
        },
        {
          $inc: { quantity: purchaseQuantity },
          $set: { purchasePrice: price },
        },
        {
          returnDocument: "after",
          session,
        },
      );

      const subtotal = purchaseQuantity * price;

      const purchaseData = {
        user: req.user._id,
        purchaseNumber: `PUR-${Date.now()}`,
        supplierName: supplierName.trim(),
        items: [
          {
            product: product._id,
            productName: product.name,
            quantity: purchaseQuantity,
            purchasePrice: price,
            subtotal,
          },
        ],
        totalAmount: subtotal,
        paymentMethod: "Cash",
        purchaseDate: new Date(),
        status: "Completed",
      };

      const purchases = await Purchase.create([purchaseData], { session });

      createdPurchase = purchases[0];
    });

    res.status(201).json({
      success: true,
      message: "Purchase recorded successfully",
      data: createdPurchase,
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

export default createPurchase;
