import fs from "fs/promises";
import { randomUUID } from "crypto";
import { PATHS } from "../config.js";

let writeChain = Promise.resolve();

async function ensureFile() {
  await fs.mkdir(PATHS.DATA_DIR, { recursive: true });
  try {
    await fs.access(PATHS.INCIDENTS_FILE);
  } catch {
    await fs.writeFile(PATHS.INCIDENTS_FILE, "[]", "utf-8");
  }
}

async function readAll() {
  await ensureFile();
  const raw = await fs.readFile(PATHS.INCIDENTS_FILE, "utf-8");
  const data = JSON.parse(raw);
  return Array.isArray(data) ? data : [];
}

async function writeAll(incidents) {
  await ensureFile();
  const tmp = PATHS.INCIDENTS_FILE + PATHS.TMP_SUFFIX;
  await fs.writeFile(tmp, JSON.stringify(incidents, null, 2), "utf-8");
  await fs.rename(tmp, PATHS.INCIDENTS_FILE);
}

function queueWrite(fn) {
  writeChain = writeChain.then(fn, fn);
  return writeChain;
}

export async function listAll() {
  return await readAll();
}

export async function findById(id) {
  const incidents = await readAll();
  return incidents.find((i) => i.id === id) || null;
}

export async function createIncident(body) {
  return queueWrite(async () => {
    const incidents = await readAll();

    const incident = {
      id: randomUUID(),
      title: String(body.title || "").trim(),
      description: String(body.description || "").trim(),
      category: body.category,
      severity: body.severity,
      status: "OPEN",
      reportedAt: new Date().toISOString(),
    };

    incidents.push(incident);
    await writeAll(incidents);
    return incident;
  });
}

export async function updateIncident(id, updates) {
  return queueWrite(async () => {
    const incidents = await readAll();
    const idx = incidents.findIndex((i) => i.id === id);
    if (idx === -1) return null;

    const allowed = {};
    if (updates.title !== undefined) allowed.title = String(updates.title).trim();
    if (updates.description !== undefined) allowed.description = String(updates.description).trim();
    if (updates.category !== undefined) allowed.category = updates.category;
    if (updates.severity !== undefined) allowed.severity = updates.severity;

    incidents[idx] = { ...incidents[idx], ...allowed };
    await writeAll(incidents);
    return incidents[idx];
  });
}

export async function updateStatus(id, nextStatus) {
  return queueWrite(async () => {
    const incidents = await readAll();
    const idx = incidents.findIndex((i) => i.id === id);
    if (idx === -1) return null;

    incidents[idx] = { ...incidents[idx], status: nextStatus };
    await writeAll(incidents);
    return incidents[idx];
  });
}

export async function deleteIncident(id) {
  return queueWrite(async () => {
    const incidents = await readAll();
    const filtered = incidents.filter((i) => i.id !== id);
    if (filtered.length === incidents.length) return false;

    await writeAll(filtered);
    return true;
  });
}

export async function addMany(list) {
  return queueWrite(async () => {
    const incidents = await readAll();
    incidents.push(...list);
    await writeAll(incidents);
    return list;
  });
}