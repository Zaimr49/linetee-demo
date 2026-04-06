#!/usr/bin/env node
/**
 * Seeds GarmentType and FabricOption collections.
 * Usage: MONGODB_URI=... node scripts/seed-garments.mjs
 * Or:    npm run seed  (reads .env via dotenv)
 */
import "dotenv/config";
import mongoose from "mongoose";
import { GarmentType } from "../src/models/GarmentType.js";
import { FabricOption } from "../src/models/FabricOption.js";

const UPPER_BODY_KEYS = [
  "totalLength", "chestWidth", "bottomWidth", "sleeveLength",
  "armhole", "sleeveOpening", "neckRibLength", "neckOpening", "shoulderToShoulder",
];

const LOWER_BODY_KEYS = [
  "totalLength", "waist", "hip", "thigh",
  "knee", "legOpening", "inseam", "rise",
];

const GARMENT_TYPES = [
  {
    slug: "t-shirt",
    name: "T-Shirt",
    category: "basic",
    measurementKeys: UPPER_BODY_KEYS,
    defaultMeasurements: {
      totalLength: { XXS: 63, XS: 65, S: 67, M: 69, L: 71, XL: 73, XXL: 75 },
      chestWidth:  { XXS: 58, XS: 59, S: 60, M: 61, L: 62, XL: 63, XXL: 64 },
      bottomWidth: { XXS: 58, XS: 59, S: 60, M: 61, L: 62, XL: 63, XXL: 64 },
      sleeveLength:{ XXS: 20, XS: 21, S: 22, M: 23, L: 24, XL: 25, XXL: 26 },
      armhole:     { XXS: 23.5, XS: 24, S: 24.5, M: 25, L: 25.5, XL: 26, XXL: 26.5 },
      sleeveOpening:{ XXS: 20.5, XS: 21, S: 21.5, M: 22, L: 22.5, XL: 23, XXL: 23.5 },
      neckRibLength:{ XXS: 2, XS: 2, S: 2, M: 2, L: 2, XL: 2, XXL: 2 },
      neckOpening: { XXS: 18, XS: 18, S: 18, M: 18, L: 18, XL: 18, XXL: 18 },
      shoulderToShoulder:{ XXS: 57, XS: 58, S: 59, M: 60, L: 61, XL: 62, XXL: 63 },
    },
  },
  {
    slug: "hoodie",
    name: "Hoodie",
    category: "basic",
    measurementKeys: UPPER_BODY_KEYS,
    defaultMeasurements: {
      totalLength: { XXS: 65, XS: 67, S: 69, M: 71, L: 73, XL: 75, XXL: 77 },
      chestWidth:  { XXS: 60, XS: 61, S: 62, M: 63, L: 64, XL: 65, XXL: 66 },
      bottomWidth: { XXS: 58, XS: 59, S: 60, M: 61, L: 62, XL: 63, XXL: 64 },
      sleeveLength:{ XXS: 62, XS: 63, S: 64, M: 65, L: 66, XL: 67, XXL: 68 },
      armhole:     { XXS: 24, XS: 24.5, S: 25, M: 25.5, L: 26, XL: 26.5, XXL: 27 },
      sleeveOpening:{ XXS: 10, XS: 10.5, S: 11, M: 11.5, L: 12, XL: 12.5, XXL: 13 },
      neckRibLength:{ XXS: 2, XS: 2, S: 2, M: 2, L: 2, XL: 2, XXL: 2 },
      neckOpening: { XXS: 18, XS: 18, S: 18, M: 18, L: 18, XL: 18, XXL: 18 },
      shoulderToShoulder:{ XXS: 58, XS: 59, S: 60, M: 61, L: 62, XL: 63, XXL: 64 },
    },
  },
  {
    slug: "crewneck",
    name: "Crew Neck",
    category: "basic",
    measurementKeys: UPPER_BODY_KEYS,
    defaultMeasurements: {
      totalLength: { XXS: 64, XS: 66, S: 68, M: 70, L: 72, XL: 74, XXL: 76 },
      chestWidth:  { XXS: 59, XS: 60, S: 61, M: 62, L: 63, XL: 64, XXL: 65 },
      bottomWidth: { XXS: 57, XS: 58, S: 59, M: 60, L: 61, XL: 62, XXL: 63 },
      sleeveLength:{ XXS: 61, XS: 62, S: 63, M: 64, L: 65, XL: 66, XXL: 67 },
      armhole:     { XXS: 24, XS: 24.5, S: 25, M: 25.5, L: 26, XL: 26.5, XXL: 27 },
      sleeveOpening:{ XXS: 10, XS: 10.5, S: 11, M: 11.5, L: 12, XL: 12.5, XXL: 13 },
      neckRibLength:{ XXS: 2.5, XS: 2.5, S: 2.5, M: 2.5, L: 2.5, XL: 2.5, XXL: 2.5 },
      neckOpening: { XXS: 17, XS: 17, S: 17, M: 17, L: 17, XL: 17, XXL: 17 },
      shoulderToShoulder:{ XXS: 57, XS: 58, S: 59, M: 60, L: 61, XL: 62, XXL: 63 },
    },
  },
  {
    slug: "long-sleeve",
    name: "Long Sleeve",
    category: "basic",
    measurementKeys: UPPER_BODY_KEYS,
    defaultMeasurements: {
      totalLength: { XXS: 64, XS: 66, S: 68, M: 70, L: 72, XL: 74, XXL: 76 },
      chestWidth:  { XXS: 57, XS: 58, S: 59, M: 60, L: 61, XL: 62, XXL: 63 },
      bottomWidth: { XXS: 57, XS: 58, S: 59, M: 60, L: 61, XL: 62, XXL: 63 },
      sleeveLength:{ XXS: 60, XS: 61, S: 62, M: 63, L: 64, XL: 65, XXL: 66 },
      armhole:     { XXS: 23.5, XS: 24, S: 24.5, M: 25, L: 25.5, XL: 26, XXL: 26.5 },
      sleeveOpening:{ XXS: 9, XS: 9.5, S: 10, M: 10.5, L: 11, XL: 11.5, XXL: 12 },
      neckRibLength:{ XXS: 2, XS: 2, S: 2, M: 2, L: 2, XL: 2, XXL: 2 },
      neckOpening: { XXS: 18, XS: 18, S: 18, M: 18, L: 18, XL: 18, XXL: 18 },
      shoulderToShoulder:{ XXS: 56, XS: 57, S: 58, M: 59, L: 60, XL: 61, XXL: 62 },
    },
  },
  {
    slug: "zip-hoodie",
    name: "Zip Hoodie",
    category: "basic",
    measurementKeys: UPPER_BODY_KEYS,
    defaultMeasurements: {
      totalLength: { XXS: 65, XS: 67, S: 69, M: 71, L: 73, XL: 75, XXL: 77 },
      chestWidth:  { XXS: 60, XS: 61, S: 62, M: 63, L: 64, XL: 65, XXL: 66 },
      bottomWidth: { XXS: 58, XS: 59, S: 60, M: 61, L: 62, XL: 63, XXL: 64 },
      sleeveLength:{ XXS: 62, XS: 63, S: 64, M: 65, L: 66, XL: 67, XXL: 68 },
      armhole:     { XXS: 24, XS: 24.5, S: 25, M: 25.5, L: 26, XL: 26.5, XXL: 27 },
      sleeveOpening:{ XXS: 10, XS: 10.5, S: 11, M: 11.5, L: 12, XL: 12.5, XXL: 13 },
      neckRibLength:{ XXS: 2, XS: 2, S: 2, M: 2, L: 2, XL: 2, XXL: 2 },
      neckOpening: { XXS: 18, XS: 18, S: 18, M: 18, L: 18, XL: 18, XXL: 18 },
      shoulderToShoulder:{ XXS: 58, XS: 59, S: 60, M: 61, L: 62, XL: 63, XXL: 64 },
    },
  },
  {
    slug: "sweatpants",
    name: "Sweatpants",
    category: "bottoms",
    measurementKeys: LOWER_BODY_KEYS,
    fitOptions: ["regular", "relaxed", "slim", "wide"],
    defaultMeasurements: {
      totalLength: { XXS: 95, XS: 97, S: 99, M: 101, L: 103, XL: 105, XXL: 107 },
      waist:       { XXS: 34, XS: 36, S: 38, M: 40, L: 42, XL: 44, XXL: 46 },
      hip:         { XXS: 52, XS: 54, S: 56, M: 58, L: 60, XL: 62, XXL: 64 },
      thigh:       { XXS: 30, XS: 31, S: 32, M: 33, L: 34, XL: 35, XXL: 36 },
      knee:        { XXS: 20, XS: 21, S: 22, M: 23, L: 24, XL: 25, XXL: 26 },
      legOpening:  { XXS: 14, XS: 14.5, S: 15, M: 15.5, L: 16, XL: 16.5, XXL: 17 },
      inseam:      { XXS: 72, XS: 74, S: 76, M: 78, L: 80, XL: 82, XXL: 84 },
      rise:        { XXS: 28, XS: 29, S: 30, M: 31, L: 32, XL: 33, XXL: 34 },
    },
  },
  {
    slug: "shorts",
    name: "Shorts",
    category: "bottoms",
    measurementKeys: LOWER_BODY_KEYS,
    fitOptions: ["regular", "relaxed", "slim", "wide"],
    defaultMeasurements: {
      totalLength: { XXS: 42, XS: 43, S: 44, M: 45, L: 46, XL: 47, XXL: 48 },
      waist:       { XXS: 34, XS: 36, S: 38, M: 40, L: 42, XL: 44, XXL: 46 },
      hip:         { XXS: 52, XS: 54, S: 56, M: 58, L: 60, XL: 62, XXL: 64 },
      thigh:       { XXS: 30, XS: 31, S: 32, M: 33, L: 34, XL: 35, XXL: 36 },
      knee:        { XXS: 22, XS: 23, S: 24, M: 25, L: 26, XL: 27, XXL: 28 },
      legOpening:  { XXS: 22, XS: 23, S: 24, M: 25, L: 26, XL: 27, XXL: 28 },
      inseam:      { XXS: 16, XS: 17, S: 18, M: 19, L: 20, XL: 21, XXL: 22 },
      rise:        { XXS: 28, XS: 29, S: 30, M: 31, L: 32, XL: 33, XXL: 34 },
    },
  },
];

const ALL_SLUGS = GARMENT_TYPES.map((g) => g.slug);
const UPPER_SLUGS = GARMENT_TYPES.filter((g) => g.category !== "bottoms").map((g) => g.slug);

const FABRIC_OPTIONS = [
  { name: "Jersey, 185GSM, 100% organic cotton", gsm: 185, composition: "100% organic cotton", garmentTypes: UPPER_SLUGS },
  { name: "Jersey, 235GSM, 100% cotton", gsm: 235, composition: "100% cotton", garmentTypes: UPPER_SLUGS },
  { name: "Jersey, 235GSM, 100% organic cotton", gsm: 235, composition: "100% organic cotton", garmentTypes: UPPER_SLUGS },
  { name: "Jersey, 295GSM, 100% cotton", gsm: 295, composition: "100% cotton", garmentTypes: ALL_SLUGS },
  { name: "Waffle Knit, 250GSM, 100% cotton", gsm: 250, composition: "100% cotton", garmentTypes: ALL_SLUGS },
  { name: "Waffle Knit, 350GSM, 100% cotton", gsm: 350, composition: "100% cotton", garmentTypes: ALL_SLUGS },
];

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI is not set. Add it to backend/.env");
    process.exit(1);
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000, family: 4 });
  console.log("Connected to MongoDB");

  await GarmentType.deleteMany({});
  const inserted = await GarmentType.insertMany(GARMENT_TYPES);
  console.log(`Seeded ${inserted.length} garment types`);

  await FabricOption.deleteMany({});
  const fabrics = await FabricOption.insertMany(FABRIC_OPTIONS);
  console.log(`Seeded ${fabrics.length} fabric options`);

  await mongoose.disconnect();
  console.log("Done");
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
