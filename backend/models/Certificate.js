import {Schema,Types,model} from "mongoose"
// import { v4 as uuidv4 } from "uuid";

const certificateSchema = Schema({
    
  userId: {
    type: Types.ObjectId,
    ref: "User",
  },

  courseId: {
    type: Types.ObjectId,
    ref: "Course",
  },

  certificateId: {
    type: String,
    // default: uuidv4,
    unique: true,
  },

  issuedAt: {
    type: Date,
    default: Date.now,
  },
},
{ timestamps: true }
)

export const CertificateModel = model("certificate",certificateSchema)
