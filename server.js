// server.js
import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config(); // Load .env variables

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(bodyParser.json());

// MongoDB connection
const client = new MongoClient(process.env.MONGODB_URI);
let bookingsCollection;

async function connectDB() {
  try {
    await client.connect();
    const db = client.db(process.env.DB_NAME || "spinly");
    bookingsCollection = db.collection("bookings");
    console.log("Connected to MongoDB");
  } catch (err) {
    console.error("MongoDB connection error:", err);
  }
}
connectDB();

// POST /api/bookings
app.post("/api/bookings", async (req, res) => {
  const booking = req.body;

  // Basic validation
  const requiredFields = ["name", "email", "phone", "service", "pickup", "delivery", "datetime"];
  for (let field of requiredFields) {
    if (!booking[field]) {
      return res.status(400).json({ error: `${field} is required` });
    }
  }

  try {
    const result = await bookingsCollection.insertOne(booking);
    res.status(201).json({ message: "Booking saved successfully", id: result.insertedId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save booking" });
  }
});

// GET /api/bookings (for admin dashboard)
app.get("/api/bookings", async (req, res) => {
  try {
    const bookings = await bookingsCollection.find({}).toArray();
    res.json(bookings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch bookings" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
