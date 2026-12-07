import { useEffect, useRef } from "react";

const THEME_COLORS = {
  obsidian: { node: "rgba(167, 139, 250, 0.55)", line: "rgba(139, 92, 246, 0.18)" },
  cyber: { node: "rgba(56, 189, 248, 0.55)", line: "rgba(6, 182, 212, 0.18)" },
  light: { node: "rgba(79, 70, 229, 0.35)", line: "rgba(99, 102, 241, 0.14)" },
};

export default function LiveBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const count = Math.min(38, Math.max(18, Math.floor((width * height) / 48000)));
    const nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      r: 1.6 + Math.random() * 1.8,
    }));

    function handleResize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    function drawFrame() {
      const themeId =
        document.documentElement.getAttribute("data-theme") || "obsidian";
      const palette = THEME_COLORS[themeId] || THEME_COLORS.obsidian;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        if (!reducedMotion) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < 0 || a.x > width) a.vx *= -1;
          if (a.y < 0 || a.y > height) a.vy *= -1;
        }

        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = palette.node;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 170) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = palette.line;
            ctx.lineWidth = (1 - dist / 170) * 1.1;
            ctx.stroke();
          }
        }
      }

      if (!reducedMotion) {
        animId = window.requestAnimationFrame(drawFrame);
      }
    }

    window.addEventListener("resize", handleResize);
    drawFrame();

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animId) window.cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div className="ct-live-bg" aria-hidden="true">
      <div className="ct-live-bg-photo" />
      <canvas ref={canvasRef} className="ct-live-bg-canvas" />
    </div>
  );
}
