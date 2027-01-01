const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());
app.get("/", (req, res) => {
    res.send("Number Guessing Game Backend is Running!");
});
// Create scores table
async function createTable() {
    await db.query(`
        CREATE TABLE IF NOT EXISTS scores (
            id SERIAL PRIMARY KEY,
            player_name VARCHAR(100) NOT NULL,
            attempts INTEGER NOT NULL
        )
    `);
}

// Test database
app.get("/test-db", async (req, res) => {
    try {
        await db.query("SELECT 1");
        res.send("PostgreSQL Connected Successfully!");
    } catch (error) {
        res.status(500).json({ message: "Database connection failed" });
    }
});

// Save score
app.post("/scores", async (req, res) => {
    const { player_name, attempts } = req.body;

    if (
        typeof player_name !== "string" ||
        !player_name.trim() ||
        player_name.length > 100 ||
        !Number.isInteger(attempts) ||
        attempts < 1
    ) {
        return res.status(400).json({
            message: "Invalid player name or attempts"
        });
    }

    try {
        await db.query(
            "INSERT INTO scores (player_name, attempts) VALUES ($1, $2)",
            [player_name.trim(), attempts]
        );

        res.status(201).json({
            message: "Score Saved Successfully!"
        });
    } catch (error) {
        res.status(500).json({ message: "Score not saved" });
    }
});

// Get all scores
app.get("/scores", async (req, res) => {
    try {
        const result = await db.query(
            "SELECT * FROM scores ORDER BY attempts ASC"
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: "Database error" });
    }
});

const PORT = process.env.PORT || 5000;

createTable()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Database initialization failed:", error.message);
        process.exit(1);
    });