import express from "express";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import { Template } from "../models/Template.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const { occasion, search, includeInactive } = req.query;
    const filter = {};
    if (includeInactive !== "true") {
      filter.isActive = true;
    }
    if (occasion && occasion !== "All") {
      filter.occasion = new RegExp(`^${occasion.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
    }
    if (search?.trim()) {
      const rx = new RegExp(search.trim(), "i");
      filter.$or = [{ title: rx }, { occasion: rx }, { tagline: rx }];
    }

    const templates = await Template.find(filter).sort({ createdAt: 1 });
    res.json({ templates });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:slug", async (req, res) => {
  try {
    const template = await Template.findOne({ slug: req.params.slug.toLowerCase() });
    if (!template) {
      return res.status(404).json({ error: "Template not found" });
    }
    res.json({ template });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    const payload = req.body;
    if (!payload.title?.trim() || !payload.occasion?.trim()) {
      return res.status(400).json({ error: "Title and occasion are required." });
    }
    const slug =
      payload.slug?.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-") ||
      payload.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");

    const existing = await Template.findOne({ slug });
    if (existing) {
      return res.status(409).json({ error: "Template with this slug already exists." });
    }

    const template = await Template.create({ ...payload, slug });
    res.status(201).json({ template });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const template = await Template.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!template) {
      return res.status(404).json({ error: "Template not found" });
    }
    res.json({ template });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const deleted = await Template.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Template not found" });
    }
    res.json({ deleted: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
