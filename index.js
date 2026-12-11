import express from "express";
import { sendSMS } from "./message.js";
import readingsRouter from "./routes/readings.js";

const app = express();
app.use(express.json());
app.use(express.static("public"));  
app.use("/api", readingsRouter);    

const SPEED_LIMIT = 90;
const ALERT_COOLDOWN = 30 * 1000;

let lastAlertTime = 0;
let alertInProgress = false;

app.get("/test-sms", async (req, res) => {
    try {
        await sendSMS();
        res.json({ success: true, message: "SMS submitted successfully." });
    } catch (error) {
        console.error("SMS error:", error.message);
        res.status(500).json({ success: false, message: "SMS submission failed." });
    }
});

app.post("/sensor-data", async (req, res) => {
    const speed = req.body.speed;

    if (typeof speed !== "number" || !Number.isFinite(speed)) {
        return res.status(400).json({ error: "Invalid speed" });
    }

    console.log("Speed:", speed);

    const now = Date.now();

    if (speed < SPEED_LIMIT && !alertInProgress && now - lastAlertTime >= ALERT_COOLDOWN) {
        alertInProgress = true;
        try {
            await sendSMS();
            lastAlertTime = Date.now();
        } catch (error) {
            console.error("SMS error:", error.message);
        } finally {
            alertInProgress = false;
        }
    }

    res.json({ success: true, speed });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});