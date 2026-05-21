import { ENUMS, TRANSITIONS } from "../config.js";

export function validateCreateIncident(body) {
  if (!body || typeof body !== "object") return "Invalid body";

  const { title, description, category, severity } = body;

  if (!title || String(title).trim().length < 3) return "Title is required (min 3 chars)";
  if (!description || String(description).trim().length < 5) return "Description is required (min 5 chars)";

  if (!ENUMS.CATEGORIES.includes(category)) {
    return `Category must be one of: ${ENUMS.CATEGORIES.join(", ")}`;
  }

  if (!ENUMS.SEVERITIES.includes(severity)) {
    return `Severity must be one of: ${ENUMS.SEVERITIES.join(", ")}`;
  }

  return null;
}

export function validateStatusChange(currentStatus, nextStatus) {
  if (!ENUMS.STATUSES.includes(nextStatus)) {
    return `Status must be one of: ${ENUMS.STATUSES.join(", ")}`;
  }

  const allowed = TRANSITIONS[currentStatus] || [];
  if (!allowed.includes(nextStatus)) {
    return `Invalid transition: ${currentStatus} -> ${nextStatus}`;
  }

  return null;
}