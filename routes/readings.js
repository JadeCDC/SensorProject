// routes/readings.js
import { Router } from "express";
import { addReading, getRecentReadings, getAveragesByHour, getReadingsBetween } from "../models/reading.js";
import { sendSMS } from "../message.js";

const router = Router();
let lastAlertTime = 0;

// ACTION 1 (insert): the Arduino posts here -> POST /api/events
router.post("/events", async (req, res) => {
  const { light, temp } = req.body;

  if (!Number.isFinite(light) || !Number.isFinite(temp)) {
    return res.status(400).json({ error: "light and temp must be numbers" });
  }

  try {
    await addReading(light, temp);

    if (temp > 28 && Date.now() - lastAlertTime > 30 * 60 * 1000) {
      lastAlertTime = Date.now();
      sendSMS().catch(err => console.error("SMS error:", err.message));
    }

    res.status(201).json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "database error" });
  }
});

// ACTION 2 (dashboard data): latest readings -> GET /api/readings
router.get("/readings", async (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 100, 1), 1000);
  try {
    res.json(await getRecentReadings(limit));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "database error" });
  }
});

// ACTION 3 (dashboard data): hourly averages -> GET /api/averages
router.get("/averages", async (req, res) => {
  try {
    res.json(await getAveragesByHour());
  } catch (err) {
  console.error(err);
  res.status(500).json({ error: err.code + ": " + err.message });
}
});

// Readings for the chosen day -> GET /api/range
router.get("/range", async (req, res) => {
  const start = new Date(req.query.start);
  const end = new Date(req.query.end);
  if (isNaN(start) || isNaN(end)) return res.status(400).json({ error: "bad date" });
  try {
    res.json(await getReadingsBetween(start, end));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "database error" });
  }
});

export default router;