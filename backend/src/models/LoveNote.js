import mongoose from "mongoose";

const loveNoteSchema = new mongoose.Schema(
  {
    authorName: { type: String, required: true, trim: true },
    occasion: { type: String, default: "Gift reaction" },
    message: { type: String, required: true },
    badge: { type: String, default: "❤️" },
    isFeatured: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const LoveNote = mongoose.model("LoveNote", loveNoteSchema);
