require('dotenv').config();
const express = require("express");
const cors = require("cors");
const mongoose = require('mongoose');
const mainRouter = require("./routes/index");

mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch((err) => console.error('Failed to connect to MongoDB', err));

const app = express();

// CORS_ORIGIN: comma-separated list of allowed frontend origins; unset allows any origin.
const origins = (process.env.CORS_ORIGIN || "").split(",").map((o) => o.trim()).filter(Boolean);
app.use(cors({
    origin: origins.length ? origins : true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
}));
app.use(express.json());

app.get("/api/health", (req, res) => {
    res.json({ ok: true, db: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
});
app.use("/api/", mainRouter);

// Vercel imports the app; locally we listen on a port.
if (!process.env.VERCEL) {
    const port = process.env.PORT || 3000;
    app.listen(port, () => console.log("Server is running on port " + port));
}

module.exports = app;
