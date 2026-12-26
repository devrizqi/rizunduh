"use client";

import React, { useEffect, useRef } from "react";

interface Star {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
}

interface Cloud {
  x: number;
  y: number;
  w: number;
  speed: number;
}

export function PixelNightSky() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const stars: Star[] = Array.from({ length: 75 }, () => ({
      x: Math.floor(Math.random() * width),
      y: Math.floor(Math.random() * height),
      size: Math.random() > 0.75 ? 3 : 2,
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.025,
    }));

    const clouds: Cloud[] = Array.from({ length: 5 }, (_, i) => ({
      x: (width / 5) * i + Math.random() * 80,
      y: 70 + Math.random() * (height * 0.45),
      w: 90 + Math.random() * 90,
      speed: 0.12 + Math.random() * 0.15,
    }));

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const render = () => {
      ctx.fillStyle = "#070b1a";
      ctx.fillRect(0, 0, width, height);

      // Subtle pixel moon top-right
      const moonX = Math.max(width - 140, width * 0.78);
      const moonY = 96;
      ctx.fillStyle = "rgba(95, 211, 138, 0.06)";
      ctx.fillRect(moonX - 10, moonY - 10, 56, 56);
      ctx.fillStyle = "rgba(232, 234, 240, 0.18)";
      ctx.fillRect(moonX, moonY, 36, 36);
      ctx.fillStyle = "#070b1a";
      ctx.fillRect(moonX + 18, moonY + 4, 18, 22);

      // Twinkling pixel stars
      for (const s of stars) {
        s.phase += s.speed;
        const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = s.size === 3 ? `rgba(95, 211, 138, ${alpha * 0.85})` : `rgba(232, 234, 240, ${alpha})`;
        ctx.fillRect(s.x, s.y, s.size, s.size);
      }

      // Subtle dark pixel clouds
      ctx.fillStyle = "rgba(14, 20, 34, 0.65)";
      for (const c of clouds) {
        c.x += c.speed;
        if (c.x > width + 40) c.x = -c.w - 40;
        const px = Math.floor(c.x);
        const py = Math.floor(c.y);
        ctx.fillRect(px, py, c.w, 16);
        ctx.fillRect(px + 16, py - 10, c.w * 0.6, 12);
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0" aria-hidden="true" />;
}
