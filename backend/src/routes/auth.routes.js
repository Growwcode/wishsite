import bcrypt from "bcryptjs";
import express from "express";
import { requireAuth, signToken } from "../middleware/auth.js";
import { User } from "../models/User.js";

const router = express.Router();

function formatUser(user) {
  return {
    id: user._id,
    username: user.username || user.name,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

router.post("/register", async (req, res) => {
  try {
    const { username, email, password, confirmPassword } = req.body;
    const cleanUsername = (username || "").trim().toLowerCase();
    const cleanEmail = (email || "").trim().toLowerCase();

    if (!cleanUsername || cleanUsername.length < 3) {
      return res.status(400).json({ error: "Username must be at least 3 characters." });
    }
    if (!cleanEmail || !cleanEmail.includes("@")) {
      return res.status(400).json({ error: "A valid email address is required." });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ error: "Passwords do not match." });
    }

    const existingUsername = await User.findOne({ username: cleanUsername });
    if (existingUsername) {
      return res.status(409).json({ error: "This username is already taken." });
    }

    const existingEmail = await User.findOne({ email: cleanEmail });
    if (existingEmail) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: cleanUsername,
      name: username.trim(),
      email: cleanEmail,
      passwordHash,
      role: "user",
    });

    const token = signToken(user);
    res.status(201).json({
      token,
      user: formatUser(user),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const identifier = (username || email || "").trim().toLowerCase();
    if (!identifier || !password) {
      return res.status(400).json({ error: "Username and password are required." });
    }

    const query = username?.trim()
      ? { username: identifier }
      : { $or: [{ username: identifier }, { email: identifier }] };

    const user = await User.findOne(query);
    if (!user) {
      return res.status(401).json({ error: "Invalid username or password." });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid username or password." });
    }

    const token = signToken(user);
    res.json({
      token,
      user: formatUser(user),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/me", requireAuth, (req, res) => {
  res.json({
    user: formatUser(req.user),
  });
});

export default router;
