import React, { useEffect, useRef } from 'react';

interface Point {
  x: number;
  y: number;
}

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

    const trailLength = 55;
    const trail: Point[] = [];
    let angle = Math.random() * Math.PI * 2;
    let x = width * 0.5;
    let y = height * 0.5;
    const speed = 1.4;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      angle += (Math.random() - 0.5) * 0.12;
      x += Math.cos(angle) * speed;
      y += Math.sin(angle) * speed;

      if (x < -20) x = width + 20;
      if (x > width + 20) x = -20;
      if (y < -20) y = height + 20;
      if (y > height + 20) y = -20;

      trail.push({ x, y });
      if (trail.length > trailLength) trail.shift();

      for (let i = 1; i < trail.length; i++) {
        const p0 = trail[i - 1];
        const p1 = trail[i];
        if (Math.hypot(p1.x - p0.x, p1.y - p0.y) > 100) continue;

        const progress = i / trail.length;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.strokeStyle = `rgba(34, 211, 238, ${progress * 0.40})`;
        ctx.lineWidth = progress * 3.2;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      if (trail.length > 0) {
        const head = trail[trail.length - 1];
        ctx.beginPath();
        ctx.arc(head.x, head.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(34, 211, 238, 0.65)';
        ctx.shadowColor = '#22d3ee';
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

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

