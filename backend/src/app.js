import express from "express";
import cors from "cors";

import incidentsRouter from "./routes/incidents.routes.js";
import { API, CORS } from "./config.js";

const app = express();

app.use(cors({ origin: CORS.ORIGIN }));
app.use(express.json());

app.use(`${API.BASE}${API.INCIDENTS}`, incidentsRouter);

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

export default app;