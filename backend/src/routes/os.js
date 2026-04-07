import { unlink } from "fs/promises";
import { Router } from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import { GarmentType } from "../models/GarmentType.js";
import { FabricOption } from "../models/FabricOption.js";
import { DesignDraft } from "../models/DesignDraft.js";
import { Collection } from "../models/Collection.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.resolve(__dirname, "../../uploads");

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

const router = Router();

// --------------- Garment types ---------------

router.get("/garment-types", async (_req, res, next) => {
  try {
    const types = await GarmentType.find().sort("name").lean();
    res.json(types);
  } catch (err) {
    next(err);
  }
});

router.get("/garment-types/:slug", async (req, res, next) => {
  try {
    const gt = await GarmentType.findOne({ slug: req.params.slug }).lean();
    if (!gt) return res.status(404).json({ error: "Garment type not found" });
    res.json(gt);
  } catch (err) {
    next(err);
  }
});

// --------------- Fabric options ---------------

router.get("/fabric-options", async (req, res, next) => {
  try {
    const filter = req.query.garmentType
      ? { garmentTypes: req.query.garmentType }
      : {};
    const options = await FabricOption.find(filter).sort("name").lean();
    res.json(options);
  } catch (err) {
    next(err);
  }
});

// --------------- Drafts ---------------

async function nextOrderNumber() {
  const last = await DesignDraft.findOne().sort("-orderNumber").lean();
  return last ? last.orderNumber + 1 : 90001;
}

router.get("/drafts", async (req, res, next) => {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};
    const drafts = await DesignDraft.find(filter)
      .sort("-createdAt")
      .lean();
    res.json(drafts);
  } catch (err) {
    next(err);
  }
});

router.post("/drafts", async (req, res, next) => {
  try {
    const { garmentTypeSlug } = req.body;
    if (!garmentTypeSlug) {
      return res.status(400).json({ error: "garmentTypeSlug is required" });
    }
    const gt = await GarmentType.findOne({ slug: garmentTypeSlug }).lean();
    if (!gt) {
      return res.status(404).json({ error: "Unknown garment type" });
    }
    const orderNumber = await nextOrderNumber();
    const draft = await DesignDraft.create({
      orderNumber,
      garmentTypeSlug,
    });
    res.status(201).json(draft.toObject());
  } catch (err) {
    next(err);
  }
});

router.get("/drafts/:id", async (req, res, next) => {
  try {
    const draft = await DesignDraft.findById(req.params.id).lean();
    if (!draft) return res.status(404).json({ error: "Draft not found" });
    res.json(draft);
  } catch (err) {
    next(err);
  }
});

router.patch("/drafts/:id/fit", async (req, res, next) => {
  try {
    const { fitType, sizeChart, specialRequests } = req.body;
    const update = {
      fit: { fitType, sizeChart: sizeChart || {}, specialRequests: specialRequests || "" },
      currentStep: "fabric",
    };
    const draft = await DesignDraft.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    }).lean();
    if (!draft) return res.status(404).json({ error: "Draft not found" });
    res.json(draft);
  } catch (err) {
    next(err);
  }
});

router.patch("/drafts/:id/fabric", async (req, res, next) => {
  try {
    const { fabricOptionId, specialRequests } = req.body;
    const update = {
      fabric: { fabricOptionId, specialRequests: specialRequests || "" },
      currentStep: "colourway",
    };
    const draft = await DesignDraft.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    }).lean();
    if (!draft) return res.status(404).json({ error: "Draft not found" });
    res.json(draft);
  } catch (err) {
    next(err);
  }
});

// --------------- File uploads ---------------

router.post("/drafts/:id/upload", upload.array("files", 10), async (req, res, next) => {
  try {
    const draft = await DesignDraft.findById(req.params.id).lean();
    if (!draft) return res.status(404).json({ error: "Draft not found" });
    const step = req.body.step || "general";
    const files = (req.files || []).map((f) => ({
      originalName: f.originalname,
      filename: f.filename,
      mimetype: f.mimetype,
      size: f.size,
      url: `/uploads/${f.filename}`,
      step,
    }));
    const existing = draft.attachments || [];
    await DesignDraft.findByIdAndUpdate(req.params.id, {
      attachments: [...existing, ...files],
    });
    res.json({ files });
  } catch (err) {
    next(err);
  }
});

router.delete("/drafts/:id/upload/:filename", async (req, res, next) => {
  try {
    const draft = await DesignDraft.findById(req.params.id).lean();
    if (!draft) return res.status(404).json({ error: "Draft not found" });
    const safe = path.basename(decodeURIComponent(req.params.filename));
    if (!safe) return res.status(400).json({ error: "Invalid filename" });
    const had = (draft.attachments || []).some((a) => a.filename === safe);
    const updated = (draft.attachments || []).filter((a) => a.filename !== safe);
    await DesignDraft.findByIdAndUpdate(req.params.id, { attachments: updated });
    if (had) {
      const diskPath = path.join(uploadsDir, safe);
      try {
        await unlink(diskPath);
      } catch (e) {
        if (e.code !== "ENOENT") throw e;
      }
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// --------------- Colourway step ---------------

router.patch("/drafts/:id/colourway", async (req, res, next) => {
  try {
    const { color, customColor, dyeType, specialRequests } = req.body;
    const update = {
      colourway: { color, customColor: customColor || "", dyeType, specialRequests: specialRequests || "" },
      currentStep: "necklabel",
    };
    const draft = await DesignDraft.findByIdAndUpdate(req.params.id, update, {
      new: true, runValidators: true,
    }).lean();
    if (!draft) return res.status(404).json({ error: "Draft not found" });
    res.json(draft);
  } catch (err) {
    next(err);
  }
});

// --------------- Necklabel step ---------------

router.patch("/drafts/:id/necklabel", async (req, res, next) => {
  try {
    const { labelOption, material, labelColor, placement, widthCm, heightCm, specialRequests } = req.body;
    const update = {
      necklabel: {
        labelOption,
        material: material || null,
        labelColor: labelColor || null,
        placement: placement || null,
        widthCm: widthCm || null,
        heightCm: heightCm || null,
        specialRequests: specialRequests || "",
      },
      currentStep: "carelabel",
    };
    const draft = await DesignDraft.findByIdAndUpdate(req.params.id, update, {
      new: true, runValidators: true,
    }).lean();
    if (!draft) return res.status(404).json({ error: "Draft not found" });
    res.json(draft);
  } catch (err) {
    next(err);
  }
});

// --------------- Carelabel step ---------------

router.patch("/drafts/:id/carelabel", async (req, res, next) => {
  try {
    const { option, specialRequests } = req.body;
    const update = {
      carelabel: {
        option: option || "no-logo",
        specialRequests: specialRequests || "",
      },
      currentStep: "embellishment",
    };
    const draft = await DesignDraft.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    }).lean();
    if (!draft) return res.status(404).json({ error: "Draft not found" });
    res.json(draft);
  } catch (err) {
    next(err);
  }
});

// --------------- Embellishment step ---------------

router.patch("/drafts/:id/embellishment", async (req, res, next) => {
  try {
    const { skipped, specialRequests } = req.body;
    const update = {
      embellishment: {
        skipped: Boolean(skipped),
        specialRequests: specialRequests || "",
      },
      currentStep: "finishings",
    };
    const draft = await DesignDraft.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    }).lean();
    if (!draft) return res.status(404).json({ error: "Draft not found" });
    res.json(draft);
  } catch (err) {
    next(err);
  }
});

// --------------- Finishings step ---------------

router.patch("/drafts/:id/finishings", async (req, res, next) => {
  try {
    const {
      skipped,
      selected,
      stitchingOption,
      stitchingCustomColor,
      sunfadeOption,
      distressingOption,
    } = req.body;
    const update = {
      finishings: {
        skipped: Boolean(skipped),
        selected: selected || {
          stitching: false,
          sunfade: false,
          distressing: false,
        },
        stitchingOption: stitchingOption || null,
        stitchingCustomColor: stitchingCustomColor || "",
        sunfadeOption: sunfadeOption || null,
        distressingOption: distressingOption || null,
      },
      currentStep: "quantity",
    };
    const draft = await DesignDraft.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    }).lean();
    if (!draft) return res.status(404).json({ error: "Draft not found" });
    res.json(draft);
  } catch (err) {
    next(err);
  }
});

// --------------- Quantity step ---------------

router.patch("/drafts/:id/quantity", async (req, res, next) => {
  try {
    const {
      sample,
      productionBySize,
      discountCode,
      specialRequests,
    } = req.body;
    const update = {
      quantity: {
        sample: sample || {
          no: true,
          digital3d: false,
          physical: false,
          digitalSizes: [],
          physicalSizes: [],
        },
        productionBySize: productionBySize || {},
        discountCode: discountCode || "",
        specialRequests: specialRequests || "",
      },
      currentStep: "packaging",
    };
    const draft = await DesignDraft.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    }).lean();
    if (!draft) return res.status(404).json({ error: "Draft not found" });
    res.json(draft);
  } catch (err) {
    next(err);
  }
});

// --------------- Packaging step ---------------

router.patch("/drafts/:id/packaging", async (req, res, next) => {
  try {
    const { choice } = req.body;
    const allowed = new Set(["neutral_polybag", "unpackaged"]);
    const resolved =
      choice !== undefined && choice !== null && allowed.has(String(choice))
        ? String(choice)
        : "neutral_polybag";
    const update = {
      packaging: { choice: resolved },
      currentStep: "delivery",
    };
    const draft = await DesignDraft.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    }).lean();
    if (!draft) return res.status(404).json({ error: "Draft not found" });
    res.json(draft);
  } catch (err) {
    next(err);
  }
});

// --------------- Delivery step ---------------

router.patch("/drafts/:id/delivery", async (req, res, next) => {
  try {
    const {
      action,
      billing = {},
      shipping = {},
      sameAsBilling = false,
      contact = {},
      specialRequests = "",
    } = req.body;

    const deliveryDoc = {
      billing: {
        companyName: String(billing.companyName || ""),
        addressLine1: String(billing.addressLine1 || ""),
        addressLine2: String(billing.addressLine2 || ""),
        zip: String(billing.zip || ""),
        city: String(billing.city || ""),
        country: String(billing.country || ""),
        vat: String(billing.vat || ""),
      },
      shipping: {
        companyName: String(shipping.companyName || ""),
        addressLine1: String(shipping.addressLine1 || ""),
        addressLine2: String(shipping.addressLine2 || ""),
        zip: String(shipping.zip || ""),
        city: String(shipping.city || ""),
        country: String(shipping.country || ""),
      },
      sameAsBilling: Boolean(sameAsBilling),
      contact: {
        name: String(contact.name || ""),
        phone: String(contact.phone || ""),
        email: String(contact.email || ""),
      },
      specialRequests: String(specialRequests || ""),
    };

    if (deliveryDoc.sameAsBilling) {
      deliveryDoc.shipping = {
        companyName: deliveryDoc.billing.companyName,
        addressLine1: deliveryDoc.billing.addressLine1,
        addressLine2: deliveryDoc.billing.addressLine2,
        zip: deliveryDoc.billing.zip,
        city: deliveryDoc.billing.city,
        country: deliveryDoc.billing.country,
      };
    }

    if (action === "quote") {
      deliveryDoc.quoteRequestedAt = new Date().toISOString();
    }

    const setFields = { delivery: deliveryDoc, currentStep: "delivery" };
    if (action === "quote") {
      setFields.status = "sample";
    }

    const mongoUpdate = { $set: setFields };
    if (action === "quote") {
      mongoUpdate.$push = {
        activityLog: {
          at: new Date(),
          message: "Quote requested — sample submitted",
          type: "quote",
        },
      };
    }

    const draft = await DesignDraft.findByIdAndUpdate(req.params.id, mongoUpdate, {
      new: true,
      runValidators: true,
    }).lean();
    if (!draft) return res.status(404).json({ error: "Draft not found" });
    res.json(draft);
  } catch (err) {
    next(err);
  }
});

// --------------- Sample overview (edit submitted sample) ---------------

router.patch("/drafts/:id/sample-overview", async (req, res, next) => {
  try {
    const draft = await DesignDraft.findById(req.params.id);
    if (!draft) return res.status(404).json({ error: "Draft not found" });
    if (draft.status !== "sample") {
      return res.status(403).json({ error: "Overview editing is only available for samples" });
    }

    const { updates, sectionTitle } = req.body;
    if (!updates || typeof updates !== "object") {
      return res.status(400).json({ error: "updates object is required" });
    }

    const allowed = new Set([
      "fit",
      "fabric",
      "colourway",
      "necklabel",
      "carelabel",
      "embellishment",
      "finishings",
      "quantity",
      "packaging",
      "delivery",
    ]);

    let touched = false;
    for (const key of Object.keys(updates)) {
      if (!allowed.has(key)) continue;
      draft[key] = updates[key];
      draft.markModified(key);
      touched = true;
    }

    if (!touched) {
      return res.status(400).json({ error: "No valid section keys in updates" });
    }

    if (!Array.isArray(draft.activityLog)) draft.activityLog = [];
    draft.activityLog.push({
      at: new Date(),
      message: sectionTitle
        ? `Sample was updated — ${sectionTitle}`
        : "Sample was updated from overview",
      type: "edit",
    });

    await draft.save();
    res.json(draft.toObject());
  } catch (err) {
    next(err);
  }
});

router.delete("/drafts/:id", async (req, res, next) => {
  try {
    const draft = await DesignDraft.findByIdAndDelete(req.params.id);
    if (!draft) return res.status(404).json({ error: "Draft not found" });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// --------------- Collections ---------------

router.get("/collections", async (_req, res, next) => {
  try {
    const cols = await Collection.find().sort("-createdAt").lean();
    res.json(cols);
  } catch (err) {
    next(err);
  }
});

router.post("/collections", async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "name is required" });
    const col = await Collection.create({ name });
    res.status(201).json(col.toObject());
  } catch (err) {
    next(err);
  }
});

router.patch("/collections/:id", async (req, res, next) => {
  try {
    const { name } = req.body;
    const update = {};
    if (name !== undefined) update.name = name;
    const col = await Collection.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    }).lean();
    if (!col) return res.status(404).json({ error: "Collection not found" });
    res.json(col);
  } catch (err) {
    next(err);
  }
});

export default router;
