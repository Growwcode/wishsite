import * as THREE from "three";

/**
 * Creates a warm wood grain CanvasTexture for doors, floors, and furniture.
 */
export function createWoodTexture(baseHex = "#4a2c18", grainHex = "#2a160a") {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 90; i += 1) {
    ctx.strokeStyle = grainHex;
    ctx.globalAlpha = 0.08 + Math.random() * 0.16;
    ctx.lineWidth = 1 + Math.random() * 2.5;
    ctx.beginPath();
    const x = Math.random() * 256;
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(
      x + (Math.random() - 0.5) * 18,
      85,
      x + (Math.random() - 0.5) * 18,
      170,
      x + (Math.random() - 0.5) * 10,
      256,
    );
    ctx.stroke();
  }

  ctx.globalAlpha = 0.28;
  ctx.strokeStyle = "#090503";
  ctx.lineWidth = 2;
  for (let x = 64; x < 256; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates a circular or rectangular woven rug texture.
 */
export function createRugTexture(primaryHex = "#7c2d12", accentHex = "#fbbf24") {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = primaryHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(128, 128, 108, 0, Math.PI * 2);
  ctx.stroke();

  ctx.globalAlpha = 0.25;
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(128, 128, 86, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.globalAlpha = 0.14;
  for (let y = 0; y < 256; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? "#ffffff" : "#000000";
    ctx.fillRect(0, y, 256, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Engraved metallic brass plaque mounted on the 3D door.
 */
export function createDoorPlaqueTexture(recipientName = "You", subtitle = "KNOCK TWICE") {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 220;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 512, 220);
  grad.addColorStop(0, "#78350f");
  grad.addColorStop(0.5, "#f59e0b");
  grad.addColorStop(1, "#92400e");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 220);

  ctx.fillStyle = "#1c1308";
  ctx.fillRect(14, 14, 484, 192);
  ctx.strokeStyle = "#fde68a";
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, 472, 180);

  ctx.fillStyle = "#fde68a";
  ctx.textAlign = "center";
  ctx.font = "600 20px monospace";
  ctx.fillText(subtitle.toUpperCase().slice(0, 30), 256, 66);

  ctx.fillStyle = "#ffffff";
  ctx.font = "italic 600 46px Georgia, serif";
  const label = `For ${recipientName}`.slice(0, 18);
  ctx.fillText(label, 256, 132);

  ctx.fillStyle = "#fbbf24";
  ctx.font = "500 18px sans-serif";
  ctx.fillText("✦  TAP DOOR 2× TO ENTER  ✦", 256, 178);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Glowing neon wall sign texture inside the 3D room.
 */
export function createNeonSignTexture(text = "Made For You", glowColor = "#fbbf24") {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, 768, 192);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "italic 700 54px Georgia, serif";

  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 28;
  ctx.strokeStyle = glowColor;
  ctx.lineWidth = 4;
  ctx.strokeText(text.slice(0, 28), 384, 96);

  ctx.shadowBlur = 10;
  ctx.fillStyle = "#ffffff";
  ctx.fillText(text.slice(0, 28), 384, 96);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Polaroid frame texture that shows a fallback immediately and draws the photo once loaded.
 */
export function createPolaroidTexture(photoUrl, caption = "Us", accentHex = "#d97706") {
  const canvas = document.createElement("canvas");
  canvas.width = 360;
  canvas.height = 420;
  const ctx = canvas.getContext("2d");

  const drawFrame = (img) => {
    ctx.fillStyle = "#faf8f5";
    ctx.fillRect(0, 0, 360, 420);

    ctx.strokeStyle = "#dfd8cc";
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 354, 414);

    if (img) {
      const size = Math.min(img.width, img.height);
      const sx = (img.width - size) / 2;
      const sy = (img.height - size) / 2;
      ctx.drawImage(img, sx, sy, size, size, 24, 24, 312, 312);
    } else {
      const grad = ctx.createLinearGradient(24, 24, 336, 336);
      grad.addColorStop(0, "#0f172a");
      grad.addColorStop(1, accentHex);
      ctx.fillStyle = grad;
      ctx.fillRect(24, 24, 312, 312);
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.font = "italic 600 30px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("♥ Memory", 180, 184);
    }

    ctx.fillStyle = "#1f2937";
    ctx.textAlign = "center";
    ctx.font = "italic 500 22px Georgia, serif";
    ctx.fillText((caption || "Always us").slice(0, 26), 180, 382);
  };

  drawFrame(null);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  if (photoUrl) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        drawFrame(img);
        tex.needsUpdate = true;
      } catch {
        // Keep fallback frame if CORS prevents readback
      }
    };
    img.src = photoUrl;
  }

  return tex;
}

/**
 * Crisp glowing glass pop-up card texture rendered in 3D when the gift box opens.
 */
export function createPopupCardTexture(text = "Happy Birthday!", accentHex = "#fbbf24") {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 180;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, 512, 180);

  const r = 28;
  ctx.beginPath();
  ctx.moveTo(16 + r, 16);
  ctx.lineTo(496 - r, 16);
  ctx.quadraticCurveTo(496, 16, 496, 16 + r);
  ctx.lineTo(496, 164 - r);
  ctx.quadraticCurveTo(496, 164, 496 - r, 164);
  ctx.lineTo(16 + r, 164);
  ctx.quadraticCurveTo(16, 164, 16, 164 - r);
  ctx.lineTo(16, 16 + r);
  ctx.quadraticCurveTo(16, 16, 16 + r, 16);
  ctx.closePath();

  ctx.fillStyle = "rgba(10, 18, 30, 0.94)";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = accentHex;
  ctx.stroke();

  ctx.fillStyle = "#fef3c7";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "italic 600 30px Georgia, serif";

  const words = String(text || "").split(" ");
  let line1 = "";
  let line2 = "";
  for (const w of words) {
    if ((line1 + " " + w).trim().length <= 24) {
      line1 = (line1 + " " + w).trim();
    } else {
      line2 = (line2 + " " + w).trim();
    }
  }

  if (line2) {
    ctx.fillText(line1, 256, 72);
    ctx.fillText(line2.slice(0, 26), 256, 114);
  } else {
    ctx.fillText(line1, 256, 92);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Twilight stone flagstone texture for the exterior porch.
 */
export function createStonePorchTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#1b2230";
  ctx.fillRect(0, 0, 256, 256);

  const tiles = [
    [0, 0, 126, 84],
    [130, 0, 126, 84],
    [0, 88, 84, 82],
    [88, 88, 168, 82],
    [0, 174, 150, 82],
    [154, 174, 102, 82],
  ];
  tiles.forEach(([x, y, w, h], i) => {
    ctx.fillStyle = i % 2 === 0 ? "#242c3d" : "#1f2737";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Woven welcome doormat outside the 3D entrance.
 */
export function createWelcomeMatTexture(recipientName = "You") {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#8a5a36";
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = "#422714";
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, 484, 228);

  ctx.fillStyle = "#1c130b";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 30px monospace";
  ctx.fillText(`WELCOME, ${String(recipientName).toUpperCase().slice(0, 14)}`, 256, 104);
  ctx.font = "italic 500 22px Georgia, serif";
  ctx.fillText("Something special waits inside", 256, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Architectural painted upper wall + paneled lower wainscot texture.
 */
export function createWallWainscotTexture(upperHex = "#122b28", trimHex = "#0a1c1a") {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = upperHex;
  ctx.fillRect(0, 0, 512, 330);

  ctx.fillStyle = "rgba(255,255,255,0.03)";
  for (let x = 0; x < 512; x += 24) {
    ctx.fillRect(x, 0, 4, 330);
  }

  ctx.fillStyle = "#d97706";
  ctx.globalAlpha = 0.35;
  ctx.fillRect(0, 326, 512, 10);
  ctx.globalAlpha = 1;

  ctx.fillStyle = trimHex;
  ctx.fillRect(0, 336, 512, 176);

  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 4;
  for (let x = 24; x < 512; x += 124) {
    ctx.strokeRect(x, 356, 86, 136);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Frosted birthday cake texture with colorful sprinkles.
 */
export function createCakeFrostingTexture(baseHex = "#fff8eb") {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 128);

  const sprinkles = ["#f43f5e", "#fbbf24", "#34d399", "#60a5fa", "#a855f7"];
  for (let i = 0; i < 65; i += 1) {
    ctx.fillStyle = sprinkles[i % sprinkles.length];
    const x = Math.random() * 250;
    const y = Math.random() * 120;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.random() * Math.PI);
    ctx.fillRect(-4, -1.5, 8, 3);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Wax-sealed folded envelope keepsake resting on the room table.
 */
export function createEnvelopeTexture(recipientName = "You", senderName = "Me") {
  const canvas = document.createElement("canvas");
  canvas.width = 360;
  canvas.height = 240;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#fdf8ee";
  ctx.fillRect(0, 0, 360, 240);
  ctx.strokeStyle = "#e7dcc5";
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 344, 224);

  ctx.strokeStyle = "#d9c8a6";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10, 12);
  ctx.lineTo(180, 130);
  ctx.lineTo(350, 12);
  ctx.stroke();

  ctx.fillStyle = "#be123c";
  ctx.beginPath();
  ctx.arc(180, 130, 24, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#4a3b2c";
  ctx.textAlign = "center";
  ctx.font = "italic 600 22px Georgia, serif";
  ctx.fillText(`For ${String(recipientName).slice(0, 14)}`, 180, 190);
  ctx.font = "500 14px monospace";
  ctx.fillText(`FROM ${String(senderName).toUpperCase().slice(0, 14)}`, 180, 214);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
