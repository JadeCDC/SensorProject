// models/reading.js
// All the SQL for the readings table lives here, so the routes stay short.
import db from "../connection.js";

// Save one reading from the Arduino
export async function addReading(brightness, temp) {
  return db.query(
    "INSERT INTO readings (recorded_at, brightness, temp) VALUES (NOW(), ?, ?)",
    [brightness, temp]
  );
}

export async function getReadingsBetween(start, end) {
  const rows = await db.query(
    "SELECT brightness, temp, recorded_at FROM readings WHERE recorded_at >= ? AND recorded_at < ? ORDER BY recorded_at",
    [start, end]
  );
  return rows.map(r => ({ light: Number(r.brightness), temp: Number(r.temp), created_at: r.recorded_at }));
}

// The latest readings, oldest first (for the line chart)
export async function getRecentReadings(limit) {
  // limit is checked by the route to be a whole number, so it is safe in the SQL
  const rows = await db.query(
    `SELECT brightness AS light, temp, recorded_at AS created_at
     FROM readings
     ORDER BY recorded_at DESC
     LIMIT ${limit}`
  );
  // mysql2 returns DECIMAL columns as text, so turn them back into numbers
  return rows.reverse().map(r => ({
    light: Number(r.light),
    temp: Number(r.temp),
    created_at: r.created_at,
  }));
}

// Average light and temperature for each hour of the day (for the bar chart)
export async function getAveragesByHour() {
  const rows = await db.query(
    `SELECT HOUR(recorded_at) AS hour_of_day,
            AVG(brightness)   AS avg_light,
            AVG(temp)         AS avg_temp,
            COUNT(*)          AS reading_count
     FROM readings
     GROUP BY HOUR(recorded_at)
     ORDER BY hour_of_day`
  );
  return rows.map(r => ({
    hour_of_day: r.hour_of_day,
    avg_light: Number(r.avg_light),
    avg_temp: Number(r.avg_temp),
    reading_count: Number(r.reading_count),
  }));
}