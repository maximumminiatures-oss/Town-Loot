import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";

import { generateSettlementTreasure } from "./treasureGenerator.js";
import { Settlement } from "./models/Settlement.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 5050;
let databaseReady = false;

app.use(cors());
app.use(express.json());

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log("MONGODB_URI not set. Running in generate-only mode.");
    return;
  }

  try {
    await mongoose.connect(uri);
    databaseReady = true;
    console.log("Connected to MongoDB.");
  } catch (error) {
    databaseReady = false;
    console.log("MongoDB unavailable. Running in generate-only mode.");
    console.log(error.message);
  }
}

app.get("/api/health", (_request, response) => {
  response.json({
    ok: true,
    databaseReady
  });
});

app.post("/api/settlements/generate", async (request, response) => {
  const treasure = generateSettlementTreasure(request.body);
  response.status(201).json({
    ...treasure,
    persisted: false
  });
});

app.post("/api/settlements", async (request, response) => {
  if (!databaseReady) {
    response.status(503).json({ error: "MongoDB is not connected." });
    return;
  }

  const saved = await Settlement.create(request.body);
  response.status(201).json({
    ...saved.toObject(),
    persisted: true
  });
});

app.get("/api/settlements", async (_request, response) => {
  if (!databaseReady) {
    response.json([]);
    return;
  }

  const settlements = await Settlement.find().sort({ createdAt: -1 }).limit(12);
  response.json(settlements);
});

app.delete("/api/settlements/:id", async (request, response) => {
  if (!databaseReady) {
    response.status(503).json({ error: "MongoDB is not connected." });
    return;
  }

  await Settlement.findByIdAndDelete(request.params.id);
  response.status(204).send();
});

connectDatabase().finally(() => {
  app.listen(port, () => {
    console.log(`Treasure API listening on http://127.0.0.1:${port}`);
  });
});
