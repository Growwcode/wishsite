import crypto from "crypto";
import express from "express";
import Razorpay from "razorpay";
import { requireAuth } from "../middleware/auth.js";
import { GiftPage } from "../models/GiftPage.js";
import { Order } from "../models/Order.js";
import { Template } from "../models/Template.js";

const router = express.Router();

function getRazorpayCredentials() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || "";
  return {
    keyId,
    keySecret,
    configured: Boolean(keyId && keySecret),
  };
}

function sanitizeGift(gift) {
  const obj = gift.toObject();
  delete obj.passwordHash;
  return obj;
}

router.get("/config", (_req, res) => {
  const { keyId, configured } = getRazorpayCredentials();
  res.json({
    configured,
    keyId: configured ? keyId : "",
  });
});

router.post("/create-order", requireAuth, async (req, res) => {
  try {
    const { giftId, buyerEmail } = req.body;
    if (!giftId) {
      return res.status(400).json({ error: "giftId is required." });
    }

    const gift = await GiftPage.findById(giftId);
    if (!gift) {
      return res.status(404).json({ error: "Gift page not found." });
    }

    if (gift.status === "published") {
      return res.json({ alreadyPublished: true, gift: sanitizeGift(gift) });
    }

    const template = await Template.findOne({ slug: gift.templateSlug });
    const amountInr = template?.price ?? 99;
    const { keyId, keySecret, configured } = getRazorpayCredentials();

    if (!configured) {
      return res.status(400).json({
        error:
          "Razorpay API keys are not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env.",
        configured: false,
      });
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const rpOrder = await razorpay.orders.create({
      amount: Math.round(amountInr * 100),
      currency: "INR",
      receipt: `gift_${gift._id.toString().slice(-10)}`,
      notes: {
        giftId: gift._id.toString(),
        giftSlug: gift.slug,
        buyerEmail: buyerEmail || gift.creatorEmail || "",
      },
    });

    res.json({
      configured: true,
      keyId,
      orderId: rpOrder.id,
      amount: rpOrder.amount,
      amountInr,
      currency: rpOrder.currency,
    });
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to create Razorpay order." });
  }
});

router.post("/verify", requireAuth, async (req, res) => {
  try {
    const {
      giftId,
      buyerEmail,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (!giftId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: "Missing Razorpay payment verification fields." });
    }

    const { keySecret, configured } = getRazorpayCredentials();
    if (!configured) {
      return res.status(400).json({ error: "Razorpay keys are not configured on the server." });
    }

    const expectedSig = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const sigBuffer = Buffer.from(razorpay_signature, "utf8");
    const expectedBuffer = Buffer.from(expectedSig, "utf8");
    const isValid =
      sigBuffer.length === expectedBuffer.length &&
      crypto.timingSafeEqual(sigBuffer, expectedBuffer);

    if (!isValid) {
      return res.status(400).json({ error: "Payment signature verification failed." });
    }

    const gift = await GiftPage.findById(giftId);
    if (!gift) {
      return res.status(404).json({ error: "Gift page not found." });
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
    gift.creatorEmail = buyerEmail?.trim().toLowerCase() || gift.creatorEmail || req.user.email;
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
      paymentProvider: "razorpay",
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      paymentRef: razorpay_payment_id,
    });

    res.json({ verified: true, gift: sanitizeGift(gift), order });
  } catch (error) {
    res.status(500).json({ error: error.message || "Payment verification failed." });
  }
});

export default router;
