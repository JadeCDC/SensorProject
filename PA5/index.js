require("dotenv").config();

const express = require("express");
import { sendSMS } from "./message.js";
const connection = require("./connection.js");
const app = express();

sendSMS();

app.get("/api/sensor", async (req, res) => {
    try {
        const results = await connection.query(`
            SELECT id, recorded_at, brightness, volume
            FROM readings
            ORDER BY recorded_at ASC
        `);
        res
.setHeader('Access-Control-Allow-Origin', '*')
.json(results);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Unable to retrieve sensor data"
        });
    }
});



app.listen(3000, () => {
    console.log("Server running on port 3000");
});
