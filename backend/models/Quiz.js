import { Schema, model, Types } from "mongoose";

const questionSchema = new Schema({
  question: {
    type: String,
    required: [true, "Question text is required"],
  },
  options: {
    type: [String],
    validate: [arr => arr.length === 4, "Must have 4 options"],
  },
  correctAnswer: {
    type: Number,
    required: [true, "Correct answer index is required"],
  },
});

const quizSchema = new Schema(
  {
    courseId: {
      type: Types.ObjectId,
      ref: "course",
      required: [true, "Course ID is required"],
    },
    questions: [{ type: questionSchema, default: [] }],
  },
  {
    versionKey: false,
    timestamps: true,
    strict: "throw",
  },
);

export const QuizModel = model("quiz", quizSchema);