export function applyWatermarkToDataUrl(dataUrl, options) {
  const {
    watermarkLines,
    pattern,
    fontFamily,
    fontColor,
    opacity,
    density,
  } = options;

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;

        // base image
        ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight);

        // watermark style
        const sizeTxt = Math.max(14, (4 / 100) * img.naturalWidth); // similar to your original logic
        ctx.font = `bold ${sizeTxt}px ${fontFamily}`;
        ctx.fillStyle = fontColor;
        ctx.globalAlpha = Math.min(1, Math.max(0, opacity / 100));
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        const lines = (watermarkLines || []).filter(Boolean);
        const safeLines = lines.length ? lines : ["Watermark"];
        const lineSpacing = sizeTxt + sizeTxt * 0.35;

        // density: higher => more dense => smaller spacing
        // scale range ~ [0.35 .. 1.15]
        const spacingScale = 1.15 - (Math.min(100, Math.max(0, density)) / 100) * 0.8;

        if (pattern === "single-line") {
          // Centered, no rotation
          const cx = canvas.width / 2;
          const cy = canvas.height / 2;

          // draw multi-line centered
          const totalHeight = (safeLines.length - 1) * lineSpacing;
          safeLines.forEach((t, idx) => {
            const y = cy - totalHeight / 2 + idx * lineSpacing;
            ctx.fillText(t, cx, y);
          });

          const out = canvas.toDataURL("image/png");
          resolve(out);
          return;
        }

        // diagonal tiled pattern (similar to your rotate/tile approach)
        ctx.save();
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((-25 * Math.PI) / 180);

        const blockSpacingX = canvas.width * 0.6 * spacingScale;
        const blockSpacingY = canvas.height * 0.36 * spacingScale;

        // Draw from far negative to far positive in rotated space
        let isOffset = false;
        for (let y = -canvas.height * 1.5; y <= canvas.height * 1.5; y += blockSpacingY) {
          for (let x = -canvas.width * 1.5; x <= canvas.width * 1.5; x += blockSpacingX) {
            const offsetX = isOffset ? blockSpacingX / 2 : 0;

            // stack lines vertically
            const totalHeight = (safeLines.length - 1) * lineSpacing;
            safeLines.forEach((t, idx) => {
              const yy = y - totalHeight / 2 + idx * lineSpacing;
              ctx.fillText(t, x + offsetX, yy);
            });
          }
          isOffset = !isOffset;
        }

        ctx.restore();

        const out = canvas.toDataURL("image/png");
        resolve(out);
      } catch (e) {
        reject(e);
      }
    };

    img.onerror = () => reject(new Error("Failed to load image for watermarking."));
    img.src = dataUrl;
  });
}