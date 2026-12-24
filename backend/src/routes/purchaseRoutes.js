import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  getPurchases,
  getPurchaseById,
  createPurchase,
} from "../controllers/purchaseController.js";

const router = express.Router();

// Protect all purchase routes
router.use(protect);

router.get("/", getPurchases);
router.get("/:id", getPurchaseById);
router.post("/", createPurchase);

export default router;
