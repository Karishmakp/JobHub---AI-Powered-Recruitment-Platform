import express from "express";
import cors from "cors";

import positionsRouter from "./routes/positions";
import applicationsRouter from "./routes/applications";
import voiceRouter from "./routes/voice";


const app = express();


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


// IMPORTANT:
// Do NOT put express.json() before multer routes only.
// JSON routes are fine.
app.use(express.json());



app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
  });
});



// API ROUTES

app.use(
  "/positions",
  positionsRouter
);


app.use(
  "/applications",
  applicationsRouter
);

app.use('/voice', voiceRouter);



// fallback

app.use(
  (_req,res)=>{
    res.status(404).json({
      error:"Route not found"
    });
  }
);



export default app;
