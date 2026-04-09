import express from "express";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import mustacheExpress from "mustache-express";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./routes/auth.js";
import courseRoutes from "./routes/courses.js";
import sessionRoutes from "./routes/sessions.js";
import bookingRoutes from "./routes/bookings.js";
import viewRoutes from "./routes/views.js";
import { attachUserFromToken } from "./middlewares/authMiddleware.js";
import organiserRoutes from "./routes/organiser.js";
import { initDb } from "./models/_db.js";

import { coursesDb } from "./models/_db.js";

async function ensureSeeded() {
  const count = await coursesDb.count({});
  if (count === 0) {
    console.log("Seeding database...");
    await import("./seed/seed.js");
  }
}




dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const app = express();

// View engine
app.engine(
  "mustache",
  mustacheExpress(path.join(__dirname, "views", "partials"), ".mustache")
);
app.set("view engine", "mustache");
app.set("views", path.join(__dirname, "views"));

// Body parsing
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cookieParser());

// Static files
app.use("/static", express.static(path.join(__dirname, "public")));

// Real auth from cookie
app.use(attachUserFromToken);

// Health route
app.get("/health", (req, res) => res.json({ ok: true }));

// Auth routes
app.use("/auth", authRoutes);

// View routes FIRST so booking form posts hit the SSR handlers
app.use("/", viewRoutes);

// API routes after view routes
app.use("/courses", courseRoutes);
app.use("/sessions", sessionRoutes);
app.use("/bookings", bookingRoutes);
app.use("/organiser", organiserRoutes);
// Error handlers
export const not_found = (req, res) =>
  res.status(404).type("text/plain").send("404 Not found.");

export const server_error = (err, req, res, next) => {
  console.error(err);
  res.status(500).type("text/plain").send("Internal Server Error.");
};

app.use(not_found);
app.use(server_error);

// Start server outside tests
if (process.env.NODE_ENV !== "test") {
  await initDb();
  await ensureSeeded();
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Yoga booking running on http://localhost:${PORT}`);
  });
}