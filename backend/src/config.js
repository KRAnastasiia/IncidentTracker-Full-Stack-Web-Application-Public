import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ROOT_DIR = __dirname;

export const HOST = "localhost";
export const PORT = 3001;

export const API = {
  BASE: "/api",
  INCIDENTS: "/incidents",
};

export const PATHS = {
  DATA_DIR: path.join(ROOT_DIR, "data"),
  INCIDENTS_FILE: path.join(ROOT_DIR, "data", "incidents.json"),
  TMP_SUFFIX: ".tmp",
};

export const CORS = {
  ORIGIN: "*",
};

export const UPLOAD = {
  FIELD_NAME: "file",
  MAX_FILE_BYTES: 2 * 1024 * 1024,
};

export const ENUMS = {
  CATEGORIES: ["IT", "SAFETY", "FACILITIES", "OTHER"],
  SEVERITIES: ["LOW", "MEDIUM", "HIGH"],
  STATUSES: ["OPEN", "INVESTIGATING", "RESOLVED", "ARCHIVED"],
};

export const TRANSITIONS = {
  OPEN: ["INVESTIGATING", "ARCHIVED"],
  INVESTIGATING: ["RESOLVED"],
  RESOLVED: ["ARCHIVED"],
  ARCHIVED: ["OPEN"],
};