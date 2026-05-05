import express from "express";
import {
  isEnrolled,
  getMyCourses,
  getCourseById,
} from "../controllers/course.controller.js";

import { verifyToken } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/courses/:id/is-enrolled", verifyToken, isEnrolled);
router.get("/courses/my", verifyToken, getMyCourses);
router.get("/courses/:id", getCourseById);

export default router;