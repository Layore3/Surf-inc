import express from "express";
import mongoose from "mongoose";
import catalogue from "./spots.json" with { type: "json" };
import { getForecast } from "./swellotter.ts";

const port = Number(process.env.PORT ?? 3001);
const mongoPort = process.env.MONGO_PORT_EXT || "27017";
const mongoUri = process.env.MONGODB_URI || `mongodb://127.0.0.1:${mongoPort}/surf_inc`;

const Spot = mongoose.model("Spot", new mongoose.Schema({
  slug: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  region: { type: String, required: true },
  latitude: { type: Number, required: true, min: -90, max: 90 },
  longitude: { type: Number, required: true, min: -180, max: 180 },
  swellOtterId: String,
  forecast: mongoose.Schema.Types.Mixed,
}, { bufferCommands: false, versionKey: false }));

let connection: Promise<typeof mongoose> | undefined;
function connect() {
  connection ??= mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 3000 }).catch((error) => {
    connection = undefined;
    throw error;
  });
  return connection;
}

async function syncSpots() {
  await connect();
  await Promise.all(catalogue.map((spot) => new Spot(spot).validate()));
  await Spot.init();
  for (const spot of catalogue) {
    await Spot.updateOne({ slug: spot.slug }, { $set: spot }, { upsert: true });
  }

  const spots = await Spot.find({ swellOtterId: { $type: "string", $ne: "" } }).lean();
  let saved = 0;
  for (const spot of spots) {
    const savedAt = new Date();
    const result = await getForecast(spot.swellOtterId!);
    if ("error" in result.body) {
      console.error(`${spot.name} : ${result.body.error}`);
      if (result.retryAfter) break;
      continue;
    }
    
    const { forecastAt, timezone, windKmh, windGustKmh, waveHeightM, swellPeriodS, seaTempC, stars, hourly, tides } = result.body;
    const forecast = {
      savedAt, forecastAt, timezone, windKmh, windGustKmh, waveHeightM, swellPeriodS, seaTempC, stars,
      hourly: hourly.map(({ forecastAt, windKmh, waveHeightM, stars }) => ({
        forecastAt, windKmh, waveHeightM, stars,
      })),
      tides,
    };
    const update = await Spot.updateOne(
      { _id: spot._id, "forecast.savedAt": { $not: { $gt: savedAt } } },
      { $set: { forecast } },
    );
    saved += update.modifiedCount;
  }
  console.log(`${catalogue.length} fiche(s) importée(s), ${saved}/${spots.length} prévision(s) enregistrée(s).`);
  if (saved !== spots.length) process.exitCode = 1;
}

if (process.argv[2] === "sync") {
  try {
    await syncSpots();
  } catch (error) {
    console.error("Synchronisation impossible.", error instanceof Error ? error.message : "");
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
} else {
  const app = express();
  const spotFields = "slug name region latitude longitude swellOtterId";

  app.get("/api/v1/spots", async (_request, response) => {
    try {
      await connect();
      const spots = await Spot.find({}, `${spotFields} -_id`).sort({ name: 1, slug: 1 }).lean();
      response.json(spots);
    } catch {
      response.status(503).json({ error: "Catalogue de spots indisponible." });
    }
  });

  app.get("/api/v1/spots/:slug", async (request, response) => {
    try {
      await connect();
      const spot = await Spot.findOne({ slug: request.params.slug }, `${spotFields} forecast -_id`).lean();
      if (!spot) return response.status(404).json({ error: "Spot introuvable." });
      response.json(spot);
    } catch {
      response.status(503).json({ error: "Catalogue de spots indisponible." });
    }
  });

  app.get(["/api/v1/spots/:id/forecast", "/api/spots/:id/forecast"], async (request, response) => {
    const result = await getForecast(request.params.id);
    if (result.retryAfter) response.set("Retry-After", result.retryAfter);
    if (result.status === 200) response.set("Cache-Control", "no-store");
    response.status(result.status).json(result.body);
  });

  app.listen(port, () => console.log(`API Express disponible sur le port ${port}.`));
}
