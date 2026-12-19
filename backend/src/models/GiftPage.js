import mongoose from "mongoose";

const photoSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    caption: { type: String, default: "" },
  },
  { _id: false },
);

const memoryCardSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    caption: { type: String, required: true },
  },
  { _id: false },
);

const reactionSchema = new mongoose.Schema(
  {
    emoji: { type: String, required: true },
    message: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true },
);

const giftPageSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    template: { type: mongoose.Schema.Types.ObjectId, ref: "Template" },
    templateSlug: { type: String, required: true },
    templateTitle: { type: String, required: true },
    occasion: { type: String, required: true },
    previewStyle: { type: String, default: "birthday" },
    themeColor: { type: String, default: "#FFF1F2" },
    accentColor: { type: String, default: "#E14B65" },
    recipientName: { type: String, required: true, trim: true },
    senderName: { type: String, required: true, trim: true },
    headline: { type: String, required: true, trim: true },
    letterBody: { type: String, required: true },
    songTitle: { type: String, default: "Our Song" },
    songUrl: { type: String, default: "" },
    musicEnabled: { type: Boolean, default: true },
    interactiveGameType: {
      type: String,
      enum: ["candles", "hearts", "reasons", "apology"],
      default: "hearts",
    },
    photos: [photoSchema],
    memoryCards: [memoryCardSchema],
    secretQuestion: {
      enabled: { type: Boolean, default: false },
      type: { type: String, enum: ["mcq", "text"], default: "mcq" },
      prompt: { type: String, default: "" },
      options: [{ type: String }],
      answer: { type: String, default: "" },
      popupMode: { type: String, enum: ["words", "photos", "mixed"], default: "mixed" },
      popupWords: [{ type: String }],
    },
    unlockAt: { type: Date, default: null },
    passwordHash: { type: String, default: "" },
    hasPassword: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },
    pricePaid: { type: Number, default: 0 },
    creatorEmail: { type: String, default: "", lowercase: true, trim: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    viewsCount: { type: Number, default: 0 },
    reactions: [reactionSchema],
    publishedAt: { type: Date, default: null },
    editableUntil: { type: Date, default: null },
  },
  { timestamps: true },
);

export const GiftPage = mongoose.model("GiftPage", giftPageSchema);
