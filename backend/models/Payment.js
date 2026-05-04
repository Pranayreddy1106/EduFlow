import {Schema,model,Types} from "mongoose"

const paymentSchema = new Schema({
    user:{
        type:Types.ObjectId,
        ref:"User"//name of the user model
    },
    course:{
        type:Types.ObjectId,
        ref:"course"// name of course model
    },
    paymentStatus:{
        type: String,
        enum: ["paid"],
        default: "paid"
    },
    transactionId:String,

},{
    timestamps:true
});

export const paymentModel= model("payment",paymentSchema) 