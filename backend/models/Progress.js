import mongoose from "mongoose";

const progressSchema = new mongoose.Schema(
{
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true,

  },

  completedLectures: {
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Lecture" }],
    default: [],
  },

  lastWatched: {
    lectureId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lecture",
    },
    timestamp: {
      type: Number, // in seconds
      default: 0,
    },
  },
},
{ timestamps: true }
);

export default mongoose.model("Progress", progressSchema);