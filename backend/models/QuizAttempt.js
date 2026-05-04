import mongoose, { Mongoose } from "mongoose";

const quizAttemptSchema=new mongoose.Schema(
    {
        userId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
        },
        courseId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Course",
        },
        score:Number,
        total:Number,
        passes:Boolean,
    },
    {timestamps:true}
);

export default mongoose.model("QuizAttempt",quizAttemptSchema);