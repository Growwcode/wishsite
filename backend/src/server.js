import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import adminRoutes from "./routes/admin.routes.js";
import authRoutes from "./routes/auth.routes.js";
import giftsRoutes from "./routes/gifts.routes.js";
import loveNotesRoutes from "./routes/loveNotes.routes.js";
import ordersRoutes from "./routes/orders.routes.js";
import paymentsRoutes from "./routes/payments.routes.js";
import templatesRoutes from "./routes/templates.routes.js";
import uploadsRoutes from "./routes/uploads.routes.js";
import { seedDatabaseIfEmpty } from "./seed/seedData.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const normalizeOrigin = (value) => value.trim().replace(/\/+$/, "");

const envOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map(normalizeOrigin)
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set(
    [
      ...envOrigins,
      process.env.CLIENT_URL ? normalizeOrigin(process.env.CLIENT_URL) : "",
      process.env.ADMIN_URL ? normalizeOrigin(process.env.ADMIN_URL) : "",
    ].filter(Boolean),
  ),
);

const allowAllOrigins = allowedOrigins.includes("*");

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowAllOrigins) {
        return callback(null, true);
      }
      if (allowedOrigins.includes(normalizeOrigin(origin))) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "4mb" }));

const DB_STATES = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "greet-backend",
    database: DB_STATES[mongoose.connection.readyState] || "unknown",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/templates", templatesRoutes);
app.use("/api/gifts", giftsRoutes);
app.use("/api/orders", ordersRoutes);
app.use("/api/payments", paymentsRoutes);
app.use("/api/uploads", uploadsRoutes);
app.use("/api/love-notes", loveNotesRoutes);
app.use("/api/admin", adminRoutes);

async function startServer() {
  const connected = await connectDB();
  if (connected) {
    await seedDatabaseIfEmpty();
  }
  app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
  });
}

startServer();
