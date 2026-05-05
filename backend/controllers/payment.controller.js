import { Payment } from "../models/Payment.js";
import { CourseModel as Course } from "../models/Course.js";

export const createPayment = async (req, res) => {
  try {
    const userId = req.user._id;
    const { courseId } = req.body;

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // 🔥 Prevent instructor enrolling own course
    if (course.instructor.toString() === userId.toString()) {
      return res.status(400).json({
        message: "Instructor cannot enroll in own course",
      });
    }

    //  Prevent duplicate payment
    const existing = await Payment.findOne({
      user: userId,
      course: courseId,
    });

    if (existing) {
      return res.status(400).json({
        message: "Payment already done",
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

    //  Auto enroll after payment (atomic)
    await Course.findByIdAndUpdate(courseId, {
      $addToSet: { students: userId },
    });

    res.status(201).json({
      message: "Payment successful & enrolled",
      payment,
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};