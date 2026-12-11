// routes/readings.js
import { Router } from "express";
import { addReading, getRecentReadings, getAveragesByHour } from "../models/reading.js";
import { sendSMS } from "../message.js";
import { sendSMS } from "../message.js";

let lastAlertTime = 0;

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
if (temp > 28 && Date.now() - lastAlertTime > 30 * 60 * 1000) {
  lastAlertTime = Date.now();
  sendSMS().catch(err => console.error("SMS error:", err.message));
}

// ACTION 2 (dashboard data): latest readings for the line chart -> GET /api/readings
router.get("/readings", async (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 100, 1), 1000);
  try {
    res.json(await getRecentReadings(limit));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "database error" });
  }
});

// ACTION 3 (dashboard data): hourly averages for the bar chart -> GET /api/averages
router.get("/averages", async (req, res) => {
  try {
    res.json(await getAveragesByHour());
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "database error" });
  }
});

export default router;