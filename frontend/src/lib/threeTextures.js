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

  // Plank seams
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

  // Inner plate
  ctx.fillStyle = "#1c1308";
  ctx.fillRect(14, 14, 484, 192);
  ctx.strokeStyle = "#fde68a";
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, 472, 180);

  ctx.fillStyle = "#fde68a";
  ctx.textAlign = "center";
  ctx.font = "600 22px monospace";
  ctx.fillText(subtitle.toUpperCase(), 256, 68);

  ctx.fillStyle = "#ffffff";
  ctx.font = "italic 600 46px Georgia, serif";
  const label = `For ${recipientName}`.slice(0, 18);
  ctx.fillText(label, 256, 134);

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
  ctx.strokeText(text.slice(0, 26), 384, 96);

  ctx.shadowBlur = 10;
  ctx.fillStyle = "#ffffff";
  ctx.fillText(text.slice(0, 26), 384, 96);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Polaroid frame texture that shows a fallback immediately and draws the photo once loaded.
 */
export function createPolaroidTexture(photoUrl, caption = "Us", accentHex = "#d97706") {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 380;
  const ctx = canvas.getContext("2d");

  const drawFrame = (img) => {
    ctx.fillStyle = "#faf8f5";
    ctx.fillRect(0, 0, 320, 380);

    // Subtle border shadow
    ctx.strokeStyle = "#e2ddd5";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 316, 376);

    if (img) {
      // Center-crop image into 280x280 frame
      const size = Math.min(img.width, img.height);
      const sx = (img.width - size) / 2;
      const sy = (img.height - size) / 2;
      ctx.drawImage(img, sx, sy, size, size, 20, 20, 280, 280);
    } else {
      const grad = ctx.createLinearGradient(20, 20, 300, 300);
      grad.addColorStop(0, "#0f172a");
      grad.addColorStop(1, accentHex);
      ctx.fillStyle = grad;
      ctx.fillRect(20, 20, 280, 280);
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.font = "italic 600 28px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("♥ Memory", 160, 168);
    }

    ctx.fillStyle = "#1f2937";
    ctx.textAlign = "center";
    ctx.font = "italic 500 21px Georgia, serif";
    ctx.fillText((caption || "Always us").slice(0, 24), 160, 344);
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
        // Keep fallback frame if canvas tainted
      }
    };
    img.src = photoUrl;
  }

  return tex;
}

/**
 * Crisp glowing glass pop-up card texture rendered in 3D when the gift box opens.
 */
export function createPopupCardTexture(text = "I'm really sorry 🥺", accentHex = "#fbbf24") {
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 170;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, 480, 170);

  // Rounded pill card
  const r = 28;
  ctx.beginPath();
  ctx.moveTo(16 + r, 16);
  ctx.lineTo(464 - r, 16);
  ctx.quadraticCurveTo(464, 16, 464, 16 + r);
  ctx.lineTo(464, 154 - r);
  ctx.quadraticCurveTo(464, 154, 464 - r, 154);
  ctx.lineTo(16 + r, 154);
  ctx.quadraticCurveTo(16, 154, 16, 154 - r);
  ctx.lineTo(16, 16 + r);
  ctx.quadraticCurveTo(16, 16, 16 + r, 16);
  ctx.closePath();

  ctx.fillStyle = "rgba(10, 16, 28, 0.92)";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = accentHex;
  ctx.stroke();

  ctx.fillStyle = "#fef3c7";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "italic 600 30px Georgia, serif";

  // Word-wrap up to 2 lines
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
    ctx.fillText(line1, 240, 68);
    ctx.fillText(line2.slice(0, 26), 240, 108);
  } else {
    ctx.fillText(line1, 240, 86);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
