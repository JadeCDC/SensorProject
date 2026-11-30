require("dotenv").config();

const express = require("express");
const twilio = require("twilio");

const app = express();

app.use(express.json());

const TEMPERATURE_LIMIT = 30;
const ALERT_COOLDOWN = 5 * 60 * 1000;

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
    const temperature = req.body.temperature;

    if (
        typeof temperature !== "number" ||
        !Number.isFinite(temperature)
    ) {
        return res.status(500).json({
            error: "Invalid temperature"
        });
    }

    console.log("Temperature:", temperature);

    const now = Date.now();

    if (
        temperature > TEMPERATURE_LIMIT &&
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
        temperature: temperature
    });
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});

/* 
The application requires the libraries we had installed and then receives the information 
needed to log in to Twilio from the .env file
The SMS message triggers when the value sent with the curl request is over 30
since that is what we hard-coded as our limit. The cooldown prevents the multiple notifications by
using the "await" function(?)
It basically stops the sendTextMessage while the alert time is still in the 5 minute cooldown and waits
until that is over to even accept another request
*/