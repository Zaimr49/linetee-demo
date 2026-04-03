/**
 * Reliable placeholder images (Picsum seeds). Swap for your own assets in /public or /src/assets.
 */
const chapterImg = (seed) => `https://picsum.photos/seed/linetee-${seed}/1400/1050`;

export const PROGRAM_CHAPTERS = [
  {
    id: "fit",
    kicker: "Module",
    title: "Fit",
    columns: [
      {
        heading: "Pre-engineered fits",
        body: "Start from silhouettes brands already run at scale—tees, crews, hoodies, and more—so development and sampling stay predictable across sizes.",
        image: chapterImg("fit-a"),
      },
      {
        heading: "Custom fit",
        body: "Submit measurements and construction notes; we translate them into blocks, panels, and grading rules you can reuse season over season.",
        image: chapterImg("fit-b"),
      },
    ],
  },
  {
    id: "fabric",
    kicker: "Module",
    title: "Fabric",
    columns: [
      {
        heading: "In-stock programs",
        body: "Jersey through French terry with GSM and hand-feel notes—ideal when you need reliable lead times from warehouse stock.",
        image: chapterImg("fabric-a"),
      },
      {
        heading: "Custom development",
        body: "When you need a proprietary blend or structure, we scope fiber, construction, MOQ, and calendar before you commit.",
        image: chapterImg("fabric-b"),
      },
    ],
  },
  {
    id: "dyes",
    kicker: "Module",
    title: "Dyes",
    columns: [
      {
        heading: "Standard & reactive solids",
        body: "Deep blacks, clean whites, and heather bases—documented with wash symbols and expected batch variance for accurate PDP copy.",
        image: chapterImg("dyes-a"),
      },
      {
        heading: "Vintage washes",
        body: "Garment dye, fade-out, and pigment routes for lived-in character while keeping fastness targets in spec.",
        image: chapterImg("dyes-b"),
      },
    ],
  },
  {
    id: "prints",
    kicker: "Module",
    title: "Prints",
    columns: [
      {
        heading: "DTG & screen",
        body: "DTG for gradients and photo-real art; screen for bold spot colors, specialty inks, and volume-efficient runs.",
        image: chapterImg("prints-a"),
      },
      {
        heading: "Hybrid stacks",
        body: "Layer screen for opacity and hand-feel, then digital for fine detail—mapped per hit in your embellishment file.",
        image: chapterImg("prints-b"),
      },
    ],
  },
  {
    id: "embroidery",
    kicker: "Module",
    title: "Embroideries & patches",
    columns: [
      {
        heading: "Embroidery",
        body: "Stitch-based decoration with underlay and pull compensation tuned for your garment weight and stretch.",
        image: chapterImg("emb-a"),
      },
      {
        heading: "Patches",
        body: "Laser-cut fabric, chenille, or hybrid patches sewn with clean edges and consistent placement.",
        image: chapterImg("emb-b"),
      },
    ],
  },
  {
    id: "distressing",
    kicker: "Module",
    title: "Distressing",
    columns: [
      {
        heading: "Hand finishing",
        body: "Controlled abrasion, edge fray, and selective cutting for vintage cues—scoped from your mockups and reference photos so intensity matches every size.",
        image: chapterImg("dist-a"),
      },
    ],
  },
  {
    id: "spraying",
    kicker: "Module",
    title: "Spraying",
    columns: [
      {
        heading: "Sunfade & pigment spray",
        body: "Mist panels for sun-washed lift or tonal grime; mark areas on your mockup and supply references for saturation and hue.",
        image: chapterImg("spray-a"),
      },
    ],
  },
  {
    id: "stitching",
    kicker: "Module",
    title: "Stitching",
    columns: [
      {
        heading: "Construction styles",
        body: "Regular coverstitch, flatlock, inside-out, or raw edges—with optional contrast thread across the line.",
        image: chapterImg("stitch-a"),
      },
      {
        heading: "Thread & tension",
        body: "Thread color libraries and tension standards are captured in the draft so bulk matches your approved sample.",
        image: chapterImg("stitch-b"),
      },
    ],
  },
  {
    id: "labels",
    kicker: "Module",
    title: "Labels",
    columns: [
      {
        heading: "Materials & placement",
        body: "Woven, polyester, or raw canvas labels with inseam loops or back placements—or supply your own trims for a matched brand system.",
        image: chapterImg("label-a"),
      },
    ],
  },
];
