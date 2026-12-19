import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import crypto from "crypto";
import express from "express";
import multer from "multer";

const router = express.Router();

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const ALLOWED_AUDIO_TYPES = new Set([
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/ogg",
  "audio/mp4",
  "audio/aac",
  "audio/x-m4a",
  "audio/webm",
]);

const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
      cb(new Error("Only JPG, PNG, WebP, and GIF images are allowed."));
      return;
    }
    cb(null, true);
  },
});

const uploadAudio = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_AUDIO_TYPES.has(file.mimetype) && !file.mimetype.startsWith("audio/")) {
      cb(new Error("Only MP3, WAV, M4A, AAC, or OGG audio clips are allowed."));
      return;
    }
    cb(null, true);
  },
});

function getR2Config() {
  const accountId = process.env.R2_ACCOUNT_ID?.trim() || "";
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim() || "";
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim() || "";
  const bucketName = process.env.R2_BUCKET_NAME?.trim() || "";
  const publicUrl = process.env.R2_PUBLIC_URL?.trim().replace(/\/$/, "") || "";

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucketName,
    publicUrl,
    configured: Boolean(accountId && accessKeyId && secretAccessKey && bucketName && publicUrl),
  };
}

function createR2Client(cfg) {
  return new S3Client({
    region: "auto",
    endpoint: `https://${cfg.accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: cfg.accessKeyId,
      secretAccessKey: cfg.secretAccessKey,
    },
  });
}

router.get("/config", (_req, res) => {
  const { configured } = getR2Config();
  res.json({
    configured,
    provider: "cloudflare-r2",
  });
});

router.post("/image", uploadImage.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image file provided." });
    }

    const cfg = getR2Config();
    if (!cfg.configured) {
      return res.status(400).json({
        error:
          "Cloudflare R2 credentials are not configured in backend/.env.",
        configured: false,
      });
    }

    const ext = req.file.mimetype.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
    const now = new Date();
    const yyyy = now.getUTCFullYear();
    const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
    const key = `gifts/${yyyy}/${mm}/${crypto.randomUUID()}.${ext}`;

    const client = createR2Client(cfg);
    await client.send(
      new PutObjectCommand({
        Bucket: cfg.bucketName,
        Key: key,
        Body: req.file.buffer,
        ContentType: req.file.mimetype,
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );

    res.status(201).json({
      url: `${cfg.publicUrl}/${key}`,
      key,
      storage: "r2",
    });
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to upload image to R2." });
  }
});

router.post("/audio", uploadAudio.single("audio"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No audio file provided." });
    }

    const cfg = getR2Config();
    if (!cfg.configured) {
      return res.status(400).json({
        error: "Cloudflare R2 credentials are not configured in backend/.env.",
        configured: false,
      });
    }

    const rawExt = req.file.originalname.split(".").pop()?.toLowerCase() || "mp3";
    const safeExt = /^[a-z0-9]{2,5}$/.test(rawExt) ? rawExt : "mp3";
    const now = new Date();
    const yyyy = now.getUTCFullYear();
    const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
    const key = `gifts/audio/${yyyy}/${mm}/${crypto.randomUUID()}.${safeExt}`;

    const client = createR2Client(cfg);
    await client.send(
      new PutObjectCommand({
        Bucket: cfg.bucketName,
        Key: key,
        Body: req.file.buffer,
        ContentType: req.file.mimetype,
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );

    res.status(201).json({
      url: `${cfg.publicUrl}/${key}`,
      key,
      storage: "r2",
    });
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to upload audio to R2." });
  }
});

router.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ error: "File exceeds the maximum upload limit (5 MB images / 3 MB audio)." });
  }
  return res.status(400).json({ error: err.message || "Invalid file upload." });
});

export default router;
