import express from "express";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import { GiftPage } from "../models/GiftPage.js";
import { LoveNote } from "../models/LoveNote.js";
import { Order } from "../models/Order.js";
import { Template } from "../models/Template.js";

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get("/stats", async (_req, res) => {
  try {
    const [
      templatesCount,
      activeTemplatesCount,
      giftsCount,
      publishedGiftsCount,
      ordersCount,
      loveNotesCount,
      revenueAgg,
      viewsAgg,
      recentOrders,
      recentGifts,
    ] = await Promise.all([
      Template.countDocuments(),
      Template.countDocuments({ isActive: true }),
      GiftPage.countDocuments(),
      GiftPage.countDocuments({ status: "published" }),
      Order.countDocuments(),
      LoveNote.countDocuments(),
      Order.aggregate([
        { $match: { paymentStatus: "paid" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      GiftPage.aggregate([
        {
          $group: {
            _id: null,
            totalViews: { $sum: "$viewsCount" },
            totalReactions: { $sum: { $size: "$reactions" } },
          },
        },
      ]),
      Order.find().sort({ createdAt: -1 }).limit(5),
      GiftPage.find().select("-passwordHash").sort({ createdAt: -1 }).limit(5),
    ]);

    res.json({
      stats: {
        templatesCount,
        activeTemplatesCount,
        giftsCount,
        publishedGiftsCount,
        draftsCount: giftsCount - publishedGiftsCount,
        ordersCount,
        loveNotesCount,
        totalRevenue: revenueAgg[0]?.total || 0,
        totalViews: viewsAgg[0]?.totalViews || 0,
        totalReactions: viewsAgg[0]?.totalReactions || 0,
      },
      recentOrders,
      recentGifts,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
