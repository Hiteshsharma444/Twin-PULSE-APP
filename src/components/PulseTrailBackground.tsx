import React, { useEffect, useRef } from 'react';

export const PulseTrailBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Subtle ECG-style heartbeat spike helper
    const ecgOffset = (t: number) => {
      const p = t % 1;
      if (p > 0.42 && p < 0.45) return -0.15;
      if (p > 0.45 && p < 0.48) return 0.9;   // sharp R-peak
      if (p > 0.48 && p < 0.51) return -0.35; // S-dip
      if (p > 0.55 && p < 0.62) return Math.sin(((p - 0.55) / 0.07) * Math.PI) * 0.22; // T-wave
      return 0;
    };

    let time = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Faint clinical grid lines
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.07)';
      ctx.lineWidth = 1;
      const gridSize = 48;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // 3 sleek horizontal telemetry lines
      const lines = [
        { y: height * 0.28, amp: 26, speed: 0.22, color: 'rgba(34, 211, 238, 0.32)', freq: 0.0028 },
        { y: height * 0.55, amp: 34, speed: 0.16, color: 'rgba(16, 185, 129, 0.28)', freq: 0.0022 },
        { y: height * 0.80, amp: 22, speed: 0.26, color: 'rgba(56, 189, 248, 0.25)', freq: 0.0032 },
      ];

      lines.forEach((line, idx) => {
        ctx.beginPath();
        ctx.strokeStyle = line.color;
        ctx.lineWidth = 1.6;
        for (let x = 0; x <= width; x += 3) {
          const phase = x * line.freq - time * line.speed + idx * 0.35;
          const yOffset = ecgOffset(phase) * line.amp;
          if (x === 0) ctx.moveTo(x, line.y - yOffset);
          else ctx.lineTo(x, line.y - yOffset);
        }
        ctx.stroke();
      });

      time += 0.012;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[1] pointer-events-none select-none"
      aria-hidden="true"
    />
  );
};

