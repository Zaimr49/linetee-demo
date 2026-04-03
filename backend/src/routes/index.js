import { Router } from "express";
import { getDbStatus } from "../config/db.js";

const router = Router();

router.get("/health", (req, res) => {
  const db = getDbStatus();
  res.json({
    ok: true,
    db,
  });
});

export default router;
