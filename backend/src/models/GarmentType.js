import mongoose from "mongoose";

const garmentTypeSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["basic", "raglan", "bottoms"],
      default: "basic",
    },
    image: { type: String, default: "" },
    sizes: {
      type: [String],
      default: ["XXS", "XS", "S", "M", "L", "XL", "XXL"],
    },
    measurementKeys: [{ type: String, trim: true }],
    fitOptions: {
      type: [String],
      default: ["regular", "custom", "boxy", "relaxed", "cropped"],
    },
    defaultMeasurements: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export const GarmentType = mongoose.model("GarmentType", garmentTypeSchema);
