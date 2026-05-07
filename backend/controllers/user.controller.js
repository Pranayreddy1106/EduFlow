import User from "../models/User.js";
import { ProgressModel } from "../models/Progress.js";
import { QuizAttemptModel } from "../models/QuizAttempt.js";
import { CertificateModel } from "../models/Certificate.js";

// GET USER PROFILE
export const getUserProfile = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);
  } catch (err) {
    next(err);
  }
};

// GET MY PROFILE (Authenticated user)
export const getMyProfile = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);
  } catch (err) {
    next(err);
  }
};

// UPDATE PROFILE
export const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { name, bio, avatar } = req.body;

    const allowedUpdates = ["name", "bio", "avatar"];
    const updates = Object.keys(req.body);
    const isValidUpdate = updates.every((update) =>
      allowedUpdates.includes(update)
    );

    if (!isValidUpdate) {
      return res.status(400).json({ message: "Invalid update fields" });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { name, bio, avatar },
      { new: true, runValidators: true }
    ).select("-password");

    res.status(200).json({
      message: "Profile updated successfully",
      user,
    });
  } catch (err) {
    next(err);
  }
};

// GET USER STATISTICS
export const getUserStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Get total courses enrolled
    const totalCoursesEnrolled = await ProgressModel.countDocuments({
      userId,
    });

    // Get total quizzes attempted
    const totalQuizzesAttempted = await QuizAttemptModel.countDocuments({
      userId,
    });

    // Get total certificates
    const totalCertificates = await CertificateModel.countDocuments({
      userId,
    });

    // Get quizzes passed
    const quizzesPassed = await QuizAttemptModel.countDocuments({
      userId,
      passed: true,
    });

    // Get average quiz score
    const quizzes = await QuizAttemptModel.find({ userId });
    const averageScore =
      quizzes.length > 0
        ? Math.round(
            quizzes.reduce((sum, q) => sum + q.score, 0) / quizzes.length
          )
        : 0;

    res.status(200).json({
      totalCoursesEnrolled,
      totalQuizzesAttempted,
      quizzesPassed,
      averageQuizScore: averageScore,
      totalCertificates,
    });
  } catch (err) {
    next(err);
  }
};

// GET ALL USERS (Admin only)
export const getAllUsers = async (req, res, next) => {
  try {
    // This is already protected by role middleware in routes
    const users = await User.find().select("-password");

    res.status(200).json({
      count: users.length,
      users,
    });
  } catch (err) {
    next(err);
  }
};

// GET USERS BY ROLE
export const getUsersByRole = async (req, res, next) => {
  try {
    const { role } = req.params;

    const validRoles = ["student", "instructor", "admin"];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const users = await User.find({ role }).select("-password");

    res.status(200).json({
      count: users.length,
      role,
      users,
    });
  } catch (err) {
    next(err);
  }
};

// DELETE USER (Admin only)
export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Prevent deleting admin
    if (user.role === "admin" && req.user.role === "admin") {
      // Allow only if same admin
      if (user._id.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: "Cannot delete other admins" });
      }
    }

    await User.findByIdAndDelete(id);

    res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};
