import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  getSales,
  getSaleById,
  createSale,
} from "../controllers/salesController.js";

const router = express.Router();

// Protect all sales routes
router.use(protect);

router.get("/", getSales);
router.get("/:id", getSaleById);
router.post("/", createSale);

export default router;
