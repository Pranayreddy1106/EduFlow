import express from "express";
import {
  enrollCourse,
  isEnrolled
} from "../controllers/course.controller.js";

import { verifyToken } from "../middleware/auth.middleware.js";

const router = express.Router();

// Enroll
router.post("/:id/enroll", verifyToken, enrollCourse);

// Check enrollment
router.get("/:id/is-enrolled", verifyToken, isEnrolled);

export default router;