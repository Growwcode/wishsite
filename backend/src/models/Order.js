import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    giftPage: { type: mongoose.Schema.Types.ObjectId, ref: "GiftPage", required: true },
    giftSlug: { type: String, required: true },
    templateSlug: { type: String, required: true },
    templateTitle: { type: String, required: true },
    recipientName: { type: String, required: true },
    buyerEmail: { type: String, default: "guest@greet.local", lowercase: true, trim: true },
    amount: { type: Number, required: true, default: 99 },
    currency: { type: String, default: "INR" },
    paymentStatus: {
      type: String,
      enum: ["paid", "refunded", "pending"],
      default: "paid",
    },
    paymentProvider: {
      type: String,
      enum: ["razorpay", "demo"],
      default: "demo",
    },
    razorpayOrderId: { type: String, default: "" },
    razorpayPaymentId: { type: String, default: "" },
    razorpaySignature: { type: String, default: "" },
    paymentRef: { type: String, required: true },
  },
  { timestamps: true },
);

export const Order = mongoose.model("Order", orderSchema);
