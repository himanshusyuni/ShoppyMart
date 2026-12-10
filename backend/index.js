require('dotenv').config();
const express = require("express");
const cors = require("cors");
const mongoose = require('mongoose');
const mainRouter = require("./routes/index");

// Connect once per server instance; retry on the next request if it failed.
// Fail within 5 s so requests get a clear 503 instead of a platform timeout.
// ATLAS_MONGODB_URI is set by the Vercel MongoDB Atlas integration; MONGODB_URI works for any other host.
const DB_URI = process.env.ATLAS_MONGODB_URI || process.env.MONGODB_URI;
let connecting = null;
function connectDb() {
    if (mongoose.connection.readyState === 1) return Promise.resolve();
    if (!DB_URI) return Promise.reject(new Error("MONGODB_URI is not set"));
    connecting ||= mongoose.connect(DB_URI, { serverSelectionTimeoutMS: 5000 })
        .then(() => console.log('Connected to MongoDB'))
        .catch((err) => {
            connecting = null;
            console.error('Failed to connect to MongoDB:', err.message);
            throw err;
        });
    return connecting;
}
connectDb().catch(() => {});

const app = express();

// CORS_ORIGIN: comma-separated list of allowed frontend origins; unset allows any origin.
const origins = (process.env.CORS_ORIGIN || "").split(",").map((o) => o.trim()).filter(Boolean);
app.use(cors({
    origin: origins.length ? origins : true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
}));
app.use(express.json());

app.get("/api/health", async (req, res) => {
    try {
        await connectDb();
        res.json({ ok: true, db: "connected" });
    } catch (err) {
        res.status(503).json({ ok: false, db: "disconnected", error: err.message });
    }
});
app.use("/api/", async (req, res, next) => {
    try {
        await connectDb();
        next();
    } catch {
        res.status(503).json({ error: "Database unavailable" });
    }
}, mainRouter);

// Vercel imports the app; locally we listen on a port.
if (!process.env.VERCEL) {
    const port = process.env.PORT || 3000;
    app.listen(port, () => console.log("Server is running on port " + port));
}

module.exports = app;
