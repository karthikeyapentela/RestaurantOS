import * as THREE from "three";

type Paint = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

function canvasTexture(w: number, h: number, paint: Paint) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext("2d")!, w, h);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

/** Small seeded generator so the room looks the same on every visit. */
export function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

export const woodFloor = () =>
  canvasTexture(1024, 1024, (ctx, w, h) => {
    const rand = seeded(7);
    const plank = w / 8;
    for (let col = 0; col < 8; col++) {
      let y = -rand() * 400;
      while (y < h) {
        const length = 380 + rand() * 300;
        ctx.fillStyle = `hsl(${24 + rand() * 6} ${34 + rand() * 10}% ${21 + rand() * 9}%)`;
        ctx.fillRect(col * plank, y, plank, length);
        for (let g = 0; g < 26; g++) {
          ctx.fillStyle = `rgba(20,10,4,${0.05 + rand() * 0.14})`;
          ctx.fillRect(col * plank + rand() * plank, y, 1 + rand() * 2, length);
        }
        ctx.fillStyle = "rgba(8,4,2,.75)";
        ctx.fillRect(col * plank, y, plank, 3);
        y += length;
      }
      ctx.fillStyle = "rgba(8,4,2,.75)";
      ctx.fillRect(col * plank, 0, 3, h);
    }
  });

export const brick = () =>
  canvasTexture(1024, 1024, (ctx, w, h) => {
    const rand = seeded(19);
    ctx.fillStyle = "#26211f";
    ctx.fillRect(0, 0, w, h);
    const rows = 16;
    const cols = 5;
    for (let r = 0; r < rows; r++) {
      for (let c = -1; c <= cols; c++) {
        const x = (c + (r % 2) / 2) * (w / cols);
        // the brick that wraps at the edge must match its other half
        const light = 21 + (((c + cols) % cols) * 37 + r * 53) % 11;
        ctx.fillStyle = `hsl(16 20% ${light}%)`;
        ctx.fillRect(x + 4, (r * h) / rows + 4, w / cols - 8, h / rows - 8);
      }
    }
    for (let i = 0; i < 9000; i++) {
      ctx.fillStyle = `rgba(${rand() > 0.5 ? "0,0,0" : "255,220,190"},${rand() * 0.09})`;
      ctx.fillRect(rand() * w, rand() * h, 3, 3);
    }
  });

export const paving = () =>
  canvasTexture(512, 512, (ctx, w, h) => {
    const rand = seeded(5);
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 2; x++) {
        ctx.fillStyle = `hsl(215 9% ${17 + rand() * 6}%)`;
        ctx.fillRect(x * (w / 2), y * (h / 4), w / 2, h / 4);
      }
      ctx.fillStyle = "#0b0d10";
      ctx.fillRect(0, y * (h / 4), w, 4);
      ctx.fillRect((y % 2 ? 0.25 : 0) * w, y * (h / 4), 4, h / 4);
      ctx.fillRect((y % 2 ? 0.75 : 0.5) * w, y * (h / 4), 4, h / 4);
    }
    for (let i = 0; i < 5000; i++) {
      ctx.fillStyle = `rgba(0,0,0,${rand() * 0.2})`;
      ctx.fillRect(rand() * w, rand() * h, 3, 3);
    }
  });

export const glow = () =>
  canvasTexture(128, 128, (ctx, w) => {
    const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.2, "rgba(255,255,255,.35)");
    g.addColorStop(0.5, "rgba(255,255,255,.08)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, w);
  });

export const sign = (font: string) =>
  canvasTexture(1024, 192, (ctx, w, h) => {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#fff";
    ctx.font = `128px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Lamplight", w / 2, h / 2 + 6);
  });

export const ticket = () =>
  canvasTexture(128, 224, (ctx, w, h) => {
    const rand = seeded(3);
    ctx.fillStyle = "#efe6d3";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#2b2622";
    ctx.fillRect(16, 18, 60, 14);
    for (let y = 54; y < h - 24; y += 20) ctx.fillRect(16, y, 40 + rand() * 54, 6);
  });

/** Not a scannable code: just the look of one on the little table stands. */
export const tableCard = () =>
  canvasTexture(128, 176, (ctx, w, h) => {
    const rand = seeded(11);
    ctx.fillStyle = "#f5ede0";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#1d1a18";
    const cell = 96 / 12;
    for (let y = 0; y < 12; y++)
      for (let x = 0; x < 12; x++) if (rand() > 0.5) ctx.fillRect(16 + x * cell, 20 + y * cell, cell, cell);
    ctx.fillRect(28, 136, 72, 8);
    ctx.fillRect(40, 152, 48, 6);
  });

export const kitchenScreen = () =>
  canvasTexture(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = "#14171a";
    ctx.fillRect(0, 0, w, h);
    const columns = [["New", "#f2a541"], ["Cooking", "#f5ede0"], ["Ready", "#86bf92"]];
    columns.forEach(([label, color], i) => {
      const x = 28 + i * 330;
      ctx.fillStyle = color;
      ctx.font = "600 44px sans-serif";
      ctx.fillText(label, x, 66);
      for (let n = 0; n < 3 - i; n++) {
        ctx.fillStyle = "#2b3035";
        ctx.fillRect(x, 96 + n * 134, 306, 116);
        ctx.fillStyle = color;
        ctx.fillRect(x, 96 + n * 134, 10, 116);
        ctx.fillStyle = "#f5ede0";
        ctx.font = "600 36px sans-serif";
        ctx.fillText(`Table ${[4, 7, 2, 5, 1, 8][i * 2 + n] ?? 3}`, x + 32, 142 + n * 134);
        ctx.fillStyle = "#8d9094";
        ctx.fillRect(x + 32, 166 + n * 134, 190, 14);
      }
    });
  });
