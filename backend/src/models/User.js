import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    street: { type: String, required: true },
    city: { type: String, required: true },
    zip: { type: String, required: true },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const settingsSchema = new mongoose.Schema(
  {
    theme: { type: String, default: "system" },
    language: { type: String, default: "en" },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    firstName: { type: String, trim: true },
    lastName: { type: String, trim: true },
    role: {
      type: String,
      enum: ["customer", "admin"],
      default: "customer",
    },
    addresses: [addressSchema],
    settings: { type: settingsSchema, default: () => ({}) },
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
