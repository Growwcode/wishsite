import bcrypt from "bcryptjs";
import crypto from "crypto";
import express from "express";
import { optionalAuth, requireAdmin, requireAuth } from "../middleware/auth.js";
import { GiftPage } from "../models/GiftPage.js";
import { Order } from "../models/Order.js";
import { Template } from "../models/Template.js";

const router = express.Router();

function buildSlug(recipientName) {
  const base =
    (recipientName || "gift")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 18) || "gift";
  const suffix = crypto.randomBytes(2).toString("hex");
  return `${base}-${suffix}`;
}

function sanitizeGiftForPublic(gift) {
  const obj = gift.toObject();
  delete obj.passwordHash;
  return obj;
}

router.get("/mine", requireAuth, async (req, res) => {
  try {
    const gifts = await GiftPage.find({
      $or: [{ userId: req.user._id }, { creatorEmail: req.user.email }],
    })
      .select("-passwordHash")
      .sort({ updatedAt: -1 });
    res.json({ gifts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/admin/all", requireAuth, requireAdmin, async (_req, res) => {
  try {
    const gifts = await GiftPage.find().select("-passwordHash").sort({ createdAt: -1 });
    res.json({ gifts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/admin/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const deleted = await GiftPage.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Gift page not found" });
    }
    res.json({ deleted: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", optionalAuth, async (req, res) => {
  try {
    const {
      templateSlug,
      recipientName,
      senderName,
      headline,
      letterBody,
      songTitle,
      songUrl,
      musicEnabled,
      interactiveGameType,
      photos,
      memoryCards,
      secretQuestion,
      unlockAt,
      password,
      creatorEmail,
      customSlug,
    } = req.body;

    const template = await Template.findOne({ slug: (templateSlug || "").toLowerCase() });
    if (!template) {
      return res.status(404).json({ error: "Selected template was not found." });
    }

    if (!recipientName?.trim() || !senderName?.trim() || !letterBody?.trim()) {
      return res.status(400).json({
        error: "Recipient name, sender name, and letter message are required.",
      });
    }

    let slug = customSlug?.trim()
      ? customSlug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-")
      : buildSlug(recipientName);

    const existingSlug = await GiftPage.findOne({ slug });
    if (existingSlug) {
      slug = buildSlug(recipientName);
    }

    let passwordHash = "";
    let hasPassword = false;
    if (password?.trim()) {
      passwordHash = await bcrypt.hash(password.trim(), 10);
      hasPassword = true;
    }

    const gift = await GiftPage.create({
      slug,
      template: template._id,
      templateSlug: template.slug,
      templateTitle: template.title,
      occasion: template.occasion,
      previewStyle: template.previewStyle,
      themeColor: template.themeColor,
      accentColor: template.accentColor,
      recipientName: recipientName.trim(),
      senderName: senderName.trim(),
      headline: headline?.trim() || template.defaultContent?.headline || "Made for you",
      letterBody: letterBody.trim(),
      songTitle: songTitle?.trim() || template.defaultContent?.songTitle || "Our Song",
      songUrl: typeof songUrl === "string" ? songUrl.trim() : "",
      musicEnabled: musicEnabled !== false,
      interactiveGameType:
        interactiveGameType || template.defaultContent?.interactiveGameType || "hearts",
      photos: Array.isArray(photos) ? photos : [],
      memoryCards: Array.isArray(memoryCards) ? memoryCards : [],
      secretQuestion: secretQuestion || template.defaultContent?.secretQuestion || undefined,
      unlockAt: unlockAt ? new Date(unlockAt) : null,
      passwordHash,
      hasPassword,
      status: "draft",
      creatorEmail: creatorEmail?.trim().toLowerCase() || req.user?.email || "",
      userId: req.user?._id || null,
    });

    res.status(201).json({ gift: sanitizeGiftForPublic(gift) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/by-id/:id", optionalAuth, async (req, res) => {
  try {
    const gift = await GiftPage.findById(req.params.id).select("-passwordHash");
    if (!gift) {
      return res.status(404).json({ error: "Gift page not found" });
    }
    res.json({ gift });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch("/:id", optionalAuth, async (req, res) => {
  try {
    const gift = await GiftPage.findById(req.params.id);
    if (!gift) {
      return res.status(404).json({ error: "Gift page not found" });
    }

    if (gift.status === "published" && gift.editableUntil && new Date() > gift.editableUntil) {
      return res.status(403).json({
        error: "The 7-day post-publish edit window for this gift has closed.",
      });
    }

    const allowedFields = [
      "recipientName",
      "senderName",
      "headline",
      "letterBody",
      "songTitle",
      "songUrl",
      "musicEnabled",
      "interactiveGameType",
      "photos",
      "memoryCards",
      "secretQuestion",
      "unlockAt",
      "creatorEmail",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        gift[field] = field === "unlockAt" ? (req.body.unlockAt ? new Date(req.body.unlockAt) : null) : req.body[field];
      }
    }

    if (req.body.clearPassword) {
      gift.passwordHash = "";
      gift.hasPassword = false;
    } else if (req.body.password?.trim()) {
      gift.passwordHash = await bcrypt.hash(req.body.password.trim(), 10);
      gift.hasPassword = true;
    }

    await gift.save();
    res.json({ gift: sanitizeGiftForPublic(gift) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/publish", requireAuth, async (req, res) => {
  try {
    const gift = await GiftPage.findById(req.params.id);
    if (!gift) {
      return res.status(404).json({ error: "Gift page not found" });
    }

    if (gift.status === "published") {
      return res.json({ gift: sanitizeGiftForPublic(gift), alreadyPublished: true });
    }

    const template = await Template.findOne({ slug: gift.templateSlug });
    const amount = template?.price ?? 99;
    const now = new Date();
    const editableUntil = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    gift.status = "published";
    gift.pricePaid = amount;
    gift.publishedAt = now;
    gift.editableUntil = editableUntil;
    gift.userId = req.user._id;
    gift.creatorEmail = req.body?.buyerEmail?.trim().toLowerCase() || gift.creatorEmail || req.user.email;
    await gift.save();

    const order = await Order.create({
      giftPage: gift._id,
      giftSlug: gift.slug,
      templateSlug: gift.templateSlug,
      templateTitle: gift.templateTitle,
      recipientName: gift.recipientName,
      buyerEmail: gift.creatorEmail || req.user?.email || "guest@greet.local",
      amount,
      currency: "INR",
      paymentStatus: "paid",
      paymentRef: `GRT-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
    });

    res.json({ gift: sanitizeGiftForPublic(gift), order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/for/:slug", async (req, res) => {
  try {
    const gift = await GiftPage.findOne({ slug: req.params.slug.toLowerCase() });
    if (!gift) {
      return res.status(404).json({ error: "This gift page does not exist." });
    }

    if (gift.unlockAt && new Date(gift.unlockAt) > new Date()) {
      return res.json({
        lockedBySchedule: true,
        unlockAt: gift.unlockAt,
        recipientName: gift.recipientName,
        occasion: gift.occasion,
        themeColor: gift.themeColor,
        accentColor: gift.accentColor,
      });
    }

    if (gift.hasPassword) {
      return res.json({
        lockedByPassword: true,
        recipientName: gift.recipientName,
        occasion: gift.occasion,
        themeColor: gift.themeColor,
        accentColor: gift.accentColor,
      });
    }

    gift.viewsCount += 1;
    await gift.save();

    res.json({ gift: sanitizeGiftForPublic(gift) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/for/:slug/unlock", async (req, res) => {
  try {
    const { passcode } = req.body;
    const gift = await GiftPage.findOne({ slug: req.params.slug.toLowerCase() });
    if (!gift) {
      return res.status(404).json({ error: "Gift page not found." });
    }

    if (gift.unlockAt && new Date(gift.unlockAt) > new Date()) {
      return res.status(403).json({ error: "This gift is scheduled to unlock later." });
    }

    if (gift.hasPassword) {
      if (!passcode?.trim()) {
        return res.status(400).json({ error: "Passcode is required." });
      }
      const match = await bcrypt.compare(passcode.trim(), gift.passwordHash);
      if (!match) {
        return res.status(401).json({ error: "Incorrect passcode. Try again." });
      }
    }

    gift.viewsCount += 1;
    await gift.save();
    res.json({ gift: sanitizeGiftForPublic(gift) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/for/:slug/react", async (req, res) => {
  try {
    const { emoji, message } = req.body;
    if (!emoji?.trim()) {
      return res.status(400).json({ error: "Emoji reaction is required." });
    }
    const gift = await GiftPage.findOne({ slug: req.params.slug.toLowerCase() });
    if (!gift) {
      return res.status(404).json({ error: "Gift page not found." });
    }

    gift.reactions.push({
      emoji: emoji.trim().slice(0, 8),
      message: (message || "").trim().slice(0, 300),
    });
    await gift.save();
    res.status(201).json({ reactions: gift.reactions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
