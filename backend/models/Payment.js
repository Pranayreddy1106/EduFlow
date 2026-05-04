import { Schema, model, Types } from "mongoose";

const paymentSchema = new Schema(
  {
    user: {
      type: Types.ObjectId,
      ref: "user",
      required: [true, "User ID is required"],
    },
    course: {
      type: Types.ObjectId,
      ref: "course",
      required: [true, "Course ID is required"],
    },
    paymentStatus: {
      type: String,
      enum: ["paid"],
      default: "paid",
    },
    transactionId: {
      type: String,
      required: [true, "Transaction ID is required"],
    },
  },
  {
    versionKey: false,
    timestamps: true,
    strict: "throw",
  },
);

export const PaymentModel = model("payment", paymentSchema);