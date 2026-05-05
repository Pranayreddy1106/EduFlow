import { Schema, model, Types } from "mongoose";

const courseSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
    },
    description: {
      type: String,
    },
    category: {
      type: String,
    },
    thumbnail: {
      type: String,
    },
    instructor: {
      type: Types.ObjectId,
      ref: "user",
      required: [true, "Instructor ID is required"],
    },
    
      price:{
        type: Number,
        required: [true, "Price is required"],
      },
    
    lectures: [
      {
        type: Types.ObjectId,
        ref: "lecture",
      },
    ],
    students: [
      {
        type: Types.ObjectId,
        ref: "user",
      },
    ],
    averageRating: {
      type: Number,
      default: 0,
    },
  },
  {
    versionKey: false,
    timestamps: true,
    strict: "throw",
  },
);

export const CourseModel = model("Course", courseSchema); 