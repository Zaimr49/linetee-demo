import mongoose from "mongoose";

const fabricOptionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    gsm: { type: Number, required: true, min: 0 },
    composition: { type: String, required: true, trim: true },
    garmentTypes: [{ type: String, lowercase: true, trim: true }],
  },
  { timestamps: true }
);

fabricOptionSchema.index({ garmentTypes: 1 });

export const FabricOption = mongoose.model("FabricOption", fabricOptionSchema);
