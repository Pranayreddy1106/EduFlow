import { Schema, model, Types } from "mongoose";

const reviewSchema = new Schema(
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
    insturctorId: {
      type: Types.ObjectId,
      ref: "user",
      required: [true, "Instructor ID is required"],
    },
    rating: {
      type: Number,
      required: [true, "Rating is required"],
      min: [1, "Min rating is 1"],
      max: [5, "Max rating is 5"],
    },
    comment: {
      type: String,
      required: [true, "Comment is required"],
    },
  },
  {
    versionKey: false,
    timestamps: true,
    strict: "throw",
  },
);

export const ReviewModel = model("review", reviewSchema);