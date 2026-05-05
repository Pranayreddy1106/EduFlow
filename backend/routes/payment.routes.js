import express from "express";
import { Payment } from "../models/Payment.js";
import { CourseModel as Course } from "../models/Course.js";
import { verifyToken } from "../middleware/auth.middleware.js";

export const createPaymentAndEnroll = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { courseId } = req.body;

    //  Validate course
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    //  Prevent instructor misuse
    if (course.instructor.toString() === userId.toString()) {
      return res.status(400).json({
        message: "Instructor cannot enroll in own course",
      });
    }

    //  Check already enrolled
    const alreadyEnrolled = course.students.some(
      (id) => id.toString() === userId.toString()
    );

    if (alreadyEnrolled) {
      return res.status(400).json({
        message: "Already enrolled",
      });
    }

    //  Prevent duplicate payment
    const existingPayment = await Payment.findOne({
      user: userId,
      course: courseId,
    });

    if (existingPayment) {
      return res.status(400).json({
        message: "Payment already exists",
      });
    }

    //  Create payment
    const payment = await Payment.create({
      user: userId,
      course: courseId,
      amount: course.price || 0,
      paymentStatus: "paid",
      transactionId: "DEMO_" + Date.now(),
    });

    //  Auto enroll (atomic)
    await Course.findByIdAndUpdate(courseId, {
      $addToSet: { students: userId },
    });

    res.status(201).json({
      message: "Payment successful & enrolled",
      data: {
        courseId,
        paymentId: payment._id,
      },
    });

  } catch (err) {
    next(err);
  }
};

const router = express.Router();

router.post("/create", verifyToken, createPaymentAndEnroll);

export default router;