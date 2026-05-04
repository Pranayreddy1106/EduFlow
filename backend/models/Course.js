import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
{
  title: { type: String, required: true },
  description: String,
  category: String,
  thumbnail: String,

  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  lectures: [
    { type: mongoose.Schema.Types.ObjectId, ref: "Lecture" }
  ],

  students: [
    { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  ],

  averageRating: { type: Number, default: 0 },
},
{ timestamps: true }
);

export default mongoose.model("Course", courseSchema);