import express from "express";
import { createPayment } from "../controllers/payment.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/payments/create", verifyToken, createPayment);

export default router;