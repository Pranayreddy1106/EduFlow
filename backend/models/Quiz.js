import {mongoose} from "mongoose";

const quizSchema=new mongoose.Schema({
    courseId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Course",
        required:true,
    },
    questions:[
        {
            question:{
                type:String,
                required:true},
            options:{
                type:[String],
                validate:[arr=>arr.length===4,"Must have 4 options"],
            },
            correctAnswer:{
                type:Number,
                required:true
            },
        }
    ],
},
{timestamps:true}
);

export default mongoose.model("Quiz",quizSchema);