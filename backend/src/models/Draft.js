import mongoose from "mongoose";

const draftItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    quantity: { type: Number, required: true, min: 1 },
    priceAtPurchase: { type: Number, required: true, min: 0 },
  },
  { _id: true }
);

const draftSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["draft", "pending", "completed", "cancelled"],
      default: "draft",
    },
    items: [draftItemSchema],
    totalPrice: { type: Number, default: 0, min: 0 },
    shippingAddressId: { type: mongoose.Schema.Types.ObjectId, default: null },
    shippingSnapshot: {
      street: String,
      city: String,
      zip: String,
    },
    couponCode: { type: String, trim: true, default: null },
  },
  { timestamps: true }
);

draftSchema.index({ userId: 1, status: 1 });

export const Draft = mongoose.model("Draft", draftSchema);
