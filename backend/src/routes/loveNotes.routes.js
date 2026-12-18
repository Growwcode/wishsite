import express from "express";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import { LoveNote } from "../models/LoveNote.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const filter = req.query.all === "true" ? {} : { isFeatured: true };
    const loveNotes = await LoveNote.find(filter).sort({ createdAt: -1 });
    res.json({ loveNotes });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    const { authorName, occasion, message, badge, isFeatured } = req.body;
    if (!authorName?.trim() || !message?.trim()) {
      return res.status(400).json({ error: "Author name and message are required." });
    }
    const loveNote = await LoveNote.create({
      authorName: authorName.trim(),
      occasion: occasion?.trim() || "Gift reaction",
      message: message.trim(),
      badge: badge?.trim() || "❤️",
      isFeatured: isFeatured !== false,
    });
    res.status(201).json({ loveNote });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const loveNote = await LoveNote.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!loveNote) {
      return res.status(404).json({ error: "Love note not found." });
    }
    res.json({ loveNote });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const deleted = await LoveNote.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Love note not found." });
    }
    res.json({ deleted: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
