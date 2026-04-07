import mongoose from "mongoose";

const WIZARD_STEPS = [
  "fit", "fabric", "colourway", "necklabel", "carelabel",
  "embellishment", "finishings", "quantity", "packaging", "delivery",
];

const designDraftSchema = new mongoose.Schema(
  {
    orderNumber: { type: Number, required: true, unique: true },
    garmentTypeSlug: { type: String, required: true, lowercase: true, trim: true },
    status: {
      type: String,
      enum: ["draft", "sample", "bulk", "completed"],
      default: "draft",
    },
    collectionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Collection",
      default: null,
    },

    fit: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    fabric: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    colourway: { type: mongoose.Schema.Types.Mixed, default: null },
    necklabel: { type: mongoose.Schema.Types.Mixed, default: null },
    carelabel: { type: mongoose.Schema.Types.Mixed, default: null },
    embellishment: { type: mongoose.Schema.Types.Mixed, default: null },
    finishings: { type: mongoose.Schema.Types.Mixed, default: null },
    quantity: { type: mongoose.Schema.Types.Mixed, default: null },
    packaging: { type: mongoose.Schema.Types.Mixed, default: null },
    delivery: { type: mongoose.Schema.Types.Mixed, default: null },

    attachments: { type: [mongoose.Schema.Types.Mixed], default: [] },

    activityLog: {
      type: [
        {
          at: { type: Date, default: Date.now },
          message: { type: String, required: true },
          type: { type: String, enum: ["quote", "edit"], default: "edit" },
        },
      ],
      default: [],
    },

    currentStep: {
      type: String,
      enum: WIZARD_STEPS,
      default: "fit",
    },
  },
  { timestamps: true }
);

designDraftSchema.index({ status: 1 });
designDraftSchema.index({ collectionId: 1 });

export { WIZARD_STEPS };
export const DesignDraft = mongoose.model("DesignDraft", designDraftSchema);
