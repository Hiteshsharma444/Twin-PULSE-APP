import React, { useEffect, useState } from 'react';

export const BootSplash: React.FC = () => {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFading(true), 850);
    const hideTimer = setTimeout(() => setVisible(false), 1350);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#05070b] transition-opacity duration-500 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="relative flex h-24 w-24 items-center justify-center">
        <div className="absolute inset-0 rounded-full border border-cyan-400/30 animate-ping" />
        <img
          src="/icon-192.png?v=3"
          alt="Bio-TWIN ICU"
          className="relative h-20 w-20 rounded-2xl shadow-[0_0_32px_rgba(34,211,238,0.45)]"
        />
      </div>
      <div className="mt-5 text-sm font-semibold tracking-[0.28em] text-cyan-200">
        BIO-TWIN ICU
      </div>
      <div className="mt-1 text-[10px] tracking-[0.2em] text-slate-400 uppercase">
        Initializing Telemetry Twin...
      </div>
    </div>
  );
};
