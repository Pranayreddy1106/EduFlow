import express from "express";
import {
  addReview,
  getCourseReviews,
} from "../controllers/review.controller.js";

import { verifyToken } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", verifyToken, addReview);
router.get("/course/:id", getCourseReviews);

export default router;