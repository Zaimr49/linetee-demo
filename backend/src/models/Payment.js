import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    draftId: { type: mongoose.Schema.Types.ObjectId, ref: "Draft", required: true },
    amount: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["pending", "succeeded", "failed", "refunded"],
      default: "pending",
    },
  },
  { timestamps: true }
);

paymentSchema.index({ draftId: 1 });

export const Payment = mongoose.model("Payment", paymentSchema);
