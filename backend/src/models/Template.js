import mongoose from "mongoose";

const memoryCardSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    caption: { type: String, required: true },
  },
  { _id: false },
);

const templateSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true },
    occasion: { type: String, required: true, trim: true },
    tagline: { type: String, required: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true, default: 99 },
    currency: { type: String, default: "INR" },
    isNewTemplate: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    pagesCount: { type: Number, default: 7 },
    gamesCount: { type: Number, default: 5 },
    themeColor: { type: String, default: "#FFF1F2" },
    accentColor: { type: String, default: "#E14B65" },
    previewStyle: {
      type: String,
      default: "birthday",
    },
    defaultContent: {
      recipientName: { type: String, default: "Maya" },
      senderName: { type: String, default: "Aarav" },
      headline: { type: String, default: "Made just for you" },
      letterBody: { type: String, default: "" },
      songTitle: { type: String, default: "Our Song — Acoustic Loop" },
      photos: [{ url: String, caption: String }],
      memoryCards: [memoryCardSchema],
      interactiveGameType: {
        type: String,
        enum: ["candles", "hearts", "reasons", "apology"],
        default: "hearts",
      },
      secretQuestion: {
        enabled: { type: Boolean, default: false },
        type: { type: String, enum: ["mcq", "text"], default: "mcq" },
        prompt: { type: String, default: "What is our favourite memory together?" },
        options: [{ type: String }],
        answer: { type: String, default: "" },
        popupMode: { type: String, enum: ["words", "photos", "mixed"], default: "mixed" },
        popupWords: [{ type: String }],
      },
    },
  },
  { timestamps: true },
);

export const Template = mongoose.model("Template", templateSchema);
