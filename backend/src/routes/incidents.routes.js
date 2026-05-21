import express from "express";
import multer from "multer";
import { randomUUID } from "crypto";

import { UPLOAD } from "../config.js";
import { parseCsvBuffer } from "../utils/csv.js";
import { validateCreateIncident, validateStatusChange } from "../utils/validate.js";

import {
  listAll,
  findById,
  createIncident,
  updateIncident,
  updateStatus,
  deleteIncident,
  addMany,
} from "../store/incidents.store.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: UPLOAD.MAX_FILE_BYTES },
});

router.get("/", async (req, res) => {
  const includeArchived = String(req.query.includeArchived || "false").toLowerCase() === "true";
  const incidents = await listAll();

  const filtered = includeArchived
    ? incidents
    : incidents.filter((i) => i.status !== "ARCHIVED");

  res.json(filtered);
});

router.get("/:id", async (req, res) => {
  const incident = await findById(req.params.id);
  if (!incident) return res.status(404).json({ error: "Incident not found" });
  res.json(incident);
});

router.post("/", async (req, res) => {
  const err = validateCreateIncident(req.body);
  if (err) return res.status(400).json({ error: err });

  const created = await createIncident(req.body);
  res.status(201).json(created);
});

router.patch("/:id", async (req, res) => {
  const updated = await updateIncident(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: "Incident not found" });
  res.json(updated);
});

router.patch("/:id/status", async (req, res) => {
  const incident = await findById(req.params.id);
  if (!incident) return res.status(404).json({ error: "Incident not found" });

  const nextStatus = req.body?.status;
  const err = validateStatusChange(incident.status, nextStatus);
  if (err) return res.status(400).json({ error: err });

  const updated = await updateStatus(req.params.id, nextStatus);
  res.json(updated);
});

router.delete("/:id", async (req, res) => {
  const ok = await deleteIncident(req.params.id);
  if (!ok) return res.status(404).json({ error: "Incident not found" });
  res.status(204).send();
});

router.post("/bulk-upload", upload.single(UPLOAD.FIELD_NAME), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "CSV file is required" });

  const rows = await parseCsvBuffer(req.file.buffer);

  const now = new Date().toISOString();
  const toInsert = [];
  let skipped = 0;

  for (const row of rows) {
    const err = validateCreateIncident(row);
    if (err) {
      skipped++;
      continue;
    }

    toInsert.push({
      id: randomUUID(),
      title: String(row.title).trim(),
      description: String(row.description).trim(),
      category: row.category,
      severity: row.severity,
      status: "OPEN",
      reportedAt: now,
    });
  }

  await addMany(toInsert);

  res.json({
    totalRows: rows.length,
    created: toInsert.length,
    skipped,
  });
});

export default router;