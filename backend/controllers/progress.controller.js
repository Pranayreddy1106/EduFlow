import { ProgressModel } from "../models/Progress.js";
import { LectureModel } from "../models/Lecture.js";
import { CourseModel } from "../models/Course.js";
import { CertificateModel } from "../models/Certificate.js";

// UPDATE PROGRESS (Mark lecture as watched)
export const updateProgress = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { courseId, lectureId, timestamp } = req.body;

    // Validate course exists
    const course = await CourseModel.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // Validate lecture exists
    const lecture = await LectureModel.findById(lectureId);
    if (!lecture) {
      return res.status(404).json({ message: "Lecture not found" });
    }

    if (lecture.courseId.toString() !== courseId.toString()) {
      return res.status(400).json({ message: "Lecture does not belong to this course" });
    }

    // Check if student is enrolled
    const isEnrolled = course.students.some(
      (id) => id.toString() === userId.toString()
    );
    if (!isEnrolled && course.instructor.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Not enrolled in this course" });
    }

    // Find or create progress record
    let progress = await ProgressModel.findOne({ userId, courseId });

    if (!progress) {
      progress = await ProgressModel.create({
        userId,
        courseId,
        completedLectures: [lectureId],
        lastWatched: {
          lectureId,
          timestamp: timestamp || 0,
        },
      });
    } else {
      // Add to completed lectures if not already there
      if (!progress.completedLectures.includes(lectureId)) {
        progress.completedLectures.push(lectureId);
      }

      // Update last watched
      progress.lastWatched = {
        lectureId,
        timestamp: timestamp || 0,
      };

      await progress.save();
    }

    let certificate = null;
    const completedCount = progress.completedLectures.length;
    const totalLectures = course.lectures.length;
    const completedCourse =
      req.user.role === "student" && totalLectures > 0 && completedCount >= totalLectures;

    if (completedCourse) {
      certificate = await CertificateModel.findOne({ userId, courseId });

      if (!certificate) {
        certificate = await CertificateModel.create({
          userId,
          courseId,
          certificateId: `CERT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        });
      }
    }

    res.status(200).json({
      message: "Progress updated",
      progress,
      certificate,
    });
  } catch (err) {
    next(err);
  }
};

// GET PROGRESS FOR A COURSE
export const getProgress = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { courseId } = req.params;

    const progress = await ProgressModel.findOne({
      userId,
      courseId,
    }).populate("completedLectures", "title duration");

    if (!progress) {
      return res.status(200).json({
        progress: null,
        message: "No progress found for this course",
      });
    }

    res.status(200).json({
      progress,
    });
  } catch (err) {
    next(err);
  }
};

// GET ALL PROGRESS FOR USER
export const getAllProgress = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const allProgress = await ProgressModel.find({ userId })
      .populate("courseId", "title thumbnail")
      .populate("completedLectures", "title");

    res.status(200).json({
      count: allProgress.length,
      progress: allProgress,
    });
  } catch (err) {
    next(err);
  }
};

// GET PROGRESS PERCENTAGE
export const getProgressPercentage = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { courseId } = req.params;

    const progress = await ProgressModel.findOne({ userId, courseId });

    if (!progress) {
      return res.status(200).json({
        percentage: 0,
        message: "No progress found",
      });
    }

    const course = await CourseModel.findById(courseId);
    const totalLectures = course.lectures.length;
    const completedLectures = progress.completedLectures.length;

    const percentage =
      totalLectures > 0 ? (completedLectures / totalLectures) * 100 : 0;

    res.status(200).json({
      percentage: Math.round(percentage),
      completed: completedLectures,
      total: totalLectures,
    });
  } catch (err) {
    next(err);
  }
};
