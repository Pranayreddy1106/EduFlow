import mongoose, { Mongoose } from "mongoose";

const reviewSchema=new mongoose.Schema(
    {
        userId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
        },
        courseId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Course",
        },
        insturctorId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
        },
        rating:{
            type:Number,
            min:1,
            max:5,
        },
        comment:String,
    },
    {timestamps:true}
);

export default mongoose.model("Review",reviewSchema);