import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    discountValue: { type: Number, required: true, min: 0 },
    discountType: {
      type: String,
      enum: ["percent", "fixed"],
      default: "percent",
    },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Coupon = mongoose.model("Coupon", couponSchema);
