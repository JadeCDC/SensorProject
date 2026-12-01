require("dotenv").config();

const express = require("express");
const twilio = require("twilio");
const connection = require("./connection.js");

const app = express();

//start twilio

app.use(express.json());

const SOUND_LIMIT = 90;
const ALERT_COOLDOWN = 30 * 1000;


let lastAlertTime = 0;
let alertInProgress = false;

const client = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
);

async function sendTextMessage() {
    const message = await client.messages.create({
        body: "sms_internal_alerts",
        from: process.env.TWILIO_PHONE_NUMBER,
        to: process.env.MY_PHONE_NUMBER
    });

    console.log("SMS submitted:", message.sid);
}

app.get("/test-sms", async (req, res) => {
    try {
        await sendTextMessage();

        res.json({
            success: true,
            message: "SMS submitted successfully."
        });
    } catch (error) {
        console.error("SMS error:", error.message);

        res.status(500).json({
            success: false,
            message: "SMS submission failed."
        });
    }
});

app.post("/sensor-data", async (req, res) => {
    const soundLevel = req.body.soundLevel;

    if (
        typeof soundLevel !== "number" ||
        !Number.isFinite(soundLevel)
    ) {
        return res.status(500).json({
            error: "Invalid sound level"
        });
    }

    console.log("Sound Level:", soundLevel);

    const now = Date.now();

    if (
        soundLevel > SOUND_LIMIT &&
        !alertInProgress &&
        now - lastAlertTime >= ALERT_COOLDOWN
    ) {
        alertInProgress = true;

        try {
            await sendTextMessage();
            lastAlertTime = Date.now();
        } catch (error) {
            console.error("SMS error:", error.message);
        } finally {
            alertInProgress = false;
        }
    }

    res.json({
        success: true,
        soundLevel: soundLevel
    });
});

//end twilio

//start mysql

const express = require("express");
const connection = require("./connection.js")
const app = express();

app.get("/api/sensor", async (req, res) => {
    try {
        const results = await connection.query(`
            SELECT id, temperature, humidity, recorded_at
            FROM sensor_readings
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


//end mysql

app.listen(3000, () => {
    console.log("Server running on port 3000");
});
