import { ReviewModel } from "../models/Review.js";
import { CourseModel } from "../models/Course.js";

export const addReview=async(req,res)=>{
    try{
        const{courseId,rating,comment}=req.body;
        const existing=await ReviewModel.findOne({
            userId:req.user._id,
            courseId:courseId,
        });
        if(existing){
            return res.status(400).json({
                message:"You already submitted feedback",
            });
        }
        const course=await CourseModel.findById(courseId);
        const review=await ReviewModel.create({
            userId:req.user._id,
            courseId,
            instructorId:course.instructor,
            rating,
            comment,
        });
        res.status(201).json(review);
    }catch(err){
        res.status(500).json({message:err.message});
    }
};

export const getCourseReviews=async(req,res)=>{
    try{
        const{id}=req.params;
        const reviews=await ReviewModel.find({courseId:id});
        res.status(200).json(reviews);
    }catch(err){
        res.status(500).json({message:err.message});
    }
};