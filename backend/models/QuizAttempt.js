import { Schema, model, Types } from "mongoose";

const quizAttemptSchema = new Schema(
  {
    userId: {
      type: Types.ObjectId,
      ref: "user",
      required: [true, "User ID is required"],
    },
    courseId: {
      type: Types.ObjectId,
      ref: "course",
      required: [true, "Course ID is required"],
    },
    score: {
      type: Number,
      required: [true, "Score is required"],
    },
    total: {
      type: Number,
      required: [true, "Total is required"],
    },
    passes: {
      type: Boolean,
      default: false,
    },
  },
  {
    versionKey: false,
    timestamps: true,
    strict: "throw",
  },
);

export const QuizAttemptModel = model("quizattempt", quizAttemptSchema);