import express from "express";
import cors from "cors";


import positionsRouter from "./routes/positions";
import applicationsRouter from "./routes/applications";
import voiceRouter from "./routes/voice";

const app = express();
console.log("APP.TS LOADED");

app.use(
  cors({
    origin: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);


// Skip JSON parsing for multipart/form-data requests
// because resume uploads are handled by Busboy.
app.use((req, res, next) => {
  const contentType = req.headers["content-type"] || "";

  if (contentType.startsWith("multipart/form-data")) {
    return next();
  }

  express.json()(req, res, next);
});


// API ROUTES

app.use(
  "/applications",
  applicationsRouter
);


app.use(
  "/positions",
  positionsRouter
);


app.use(
  "/voice",
  voiceRouter
);


// Health check

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
  });
});


// Fallback

app.use((_req, res) => {
  res.status(404).json({
    error: "Route not found",
  });
});


export default app;