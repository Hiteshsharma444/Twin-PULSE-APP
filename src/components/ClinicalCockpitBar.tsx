import React, { useEffect, useMemo, useState } from 'react';

type PresetKey = 'stable' | 'early' | 'shock' | 'recovery';

interface Scenario {
  label: string;
  risk: number;
  hr: number;
  spo2: number;
  map: number;
  lactate: number;
  projectedMap: number;
  projectedRisk: number;
  sparkHr: number[];
  sparkSpo2: number[];
  sparkMap: number[];
  sparkLac: number[];
  note: string;
}

const SCENARIOS: Record<PresetKey, Scenario> = {
  stable: {
    label: 'Stable',
    risk: 18,
    hr: 76,
    spo2: 98,
    map: 84,
    lactate: 1.1,
    projectedMap: 85,
    projectedRisk: 14,
    sparkHr: [78, 77, 75, 76, 77, 76, 75, 76],
    sparkSpo2: [98, 98, 99, 98, 98, 99, 98, 98],
    sparkMap: [82, 83, 84, 83, 85, 84, 84, 84],
    sparkLac: [1.3, 1.2, 1.2, 1.1, 1.1, 1.1, 1.1, 1.1],
    note: 'Routine monitoring. Continue maintenance fluids and q4h lactate check.',
  },
  early: {
    label: 'Early Sepsis',
    risk: 48,
    hr: 104,
    spo2: 94,
    map: 68,
    lactate: 2.6,
    projectedMap: 76,
    projectedRisk: 34,
    sparkHr: [92, 95, 97, 99, 101, 103, 104, 104],
    sparkSpo2: [97, 96, 96, 95, 95, 94, 94, 94],
    sparkMap: [78, 75, 74, 72, 71, 70, 69, 68],
    sparkLac: [1.6, 1.8, 2.0, 2.1, 2.3, 2.4, 2.5, 2.6],
    note: 'Initiate sepsis bundle: draw cultures, consider 30 mL/kg crystalloid bolus, early broad-spectrum antibiotics.',
  },
  shock: {
    label: 'Septic Shock',
    risk: 82,
    hr: 128,
    spo2: 89,
    map: 54,
    lactate: 4.8,
    projectedMap: 69,
    projectedRisk: 57,
    sparkHr: [112, 115, 119, 122, 124, 126, 127, 128],
    sparkSpo2: [94, 93, 92, 91, 91, 90, 89, 89],
    sparkMap: [68, 65, 63, 60, 58, 56, 55, 54],
    sparkLac: [2.8, 3.1, 3.4, 3.8, 4.1, 4.4, 4.6, 4.8],
    note: 'Critical hemodynamic instability. Titrate norepinephrine for MAP >= 65 mmHg, escalate respiratory support.',
  },
  recovery: {
    label: 'Recovery',
    risk: 29,
    hr: 86,
    spo2: 97,
    map: 77,
    lactate: 1.7,
    projectedMap: 80,
    projectedRisk: 20,
    sparkHr: [108, 102, 98, 95, 92, 89, 87, 86],
    sparkSpo2: [93, 94, 95, 95, 96, 96, 97, 97],
    sparkMap: [64, 67, 70, 72, 74, 75, 76, 77],
    sparkLac: [3.2, 2.9, 2.6, 2.4, 2.1, 1.9, 1.8, 1.7],
    note: 'Positive response to intervention. Continue weaning vasopressors and monitor urine output.',
  },
};

function Sparkline({ data, color }: { data: number[]; color: string }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * 64;
      const y = 18 - ((v - min) / range) * 14;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg width="64" height="20" className="overflow-visible">
      <polyline fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={pts} />
    </svg>
  );
}

export const ClinicalCockpitBar: React.FC = () => {
  const [preset, setPreset] = useState<PresetKey>('early');
  const [open, setOpen] = useState<boolean>(true);
  const [soundOn, setSoundOn] = useState<boolean>(false);
  const [online, setOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);

  const s = SCENARIOS[preset];

  const theme = useMemo(() => {
    if (s.risk >= 65) return { accent: '#fb7185', border: 'border-rose-500/60 shadow-[0_0_24px_rgba(244,63,94,0.28)]', badge: 'bg-rose-500/20 text-rose-300', label: 'CRITICAL' };
    if (s.risk >= 35) return { accent: '#fbbf24', border: 'border-amber-400/50 shadow-[0_0_20px_rgba(251,191,36,0.22)]', badge: 'bg-amber-500/20 text-amber-200', label: 'WATCH' };
    return { accent: '#22d3ee', border: 'border-cyan-400/40 shadow-[0_0_20px_rgba(34,211,238,0.18)]', badge: 'bg-emerald-500/20 text-emerald-300', label: 'STABLE' };
  }, [s.risk]);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  // Optional audio chime + haptic vibrate on critical scenario
  useEffect(() => {
    if (!soundOn || s.risk < 65) return;
    if (navigator.vibrate) navigator.vibrate([120, 80, 120]);
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.value = 0.06;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      setTimeout(() => {
        osc.stop();
        ctx.close();
      }, 180);
    } catch {
      // Audio blocked by browser policy
    }
  }, [preset, soundOn, s.risk]);

  const speakSummary = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(
      `Bed ICU 04 status: ${s.label}. Sepsis risk ${s.risk} percent. Heart rate ${s.hr}, S p O 2 ${s.spo2} percent, mean arterial pressure ${s.map}, lactate ${s.lactate}. ${s.note}`
    );
    utter.rate = 1.02;
    window.speechSynthesis.speak(utter);
  };

  const exportHandover = () => {
    const content = [
      'BIO-TWIN ICU — CLINICAL SHIFT HANDOVER',
      `Generated: ${new Date().toLocaleString()}`,
      `Bed: ICU-04 | Scenario: ${s.label} (${theme.label})`,
      '----------------------------------------',
      `Sepsis Risk Score : ${s.risk}%  (Projected +30m: ${s.projectedRisk}%)`,
      `Heart Rate (HR)   : ${s.hr} bpm`,
      `SpO2              : ${s.spo2}%`,
      `MAP               : ${s.map} mmHg (Projected +30m: ${s.projectedMap} mmHg)`,
      `Lactate           : ${s.lactate} mmol/L`,
      '----------------------------------------',
      `Recommended Focus : ${s.note}`,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BioTWIN-ICU04-Handover-${preset}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed bottom-3 left-3 right-3 z-50 mx-auto max-w-4xl">
      {!online && (
        <div className="mb-2 rounded-lg border border-amber-400/40 bg-amber-950/80 px-3 py-1.5 text-center text-xs font-medium text-amber-200 backdrop-blur-md">
          Offline Telemetry Cache Active — Displaying local clinical twin presets
        </div>
      )}

      <div className={`rounded-2xl border bg-[#070b14]/85 text-white backdrop-blur-xl transition-all duration-300 ${theme.border}`}>
        {/* Compact Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2.5 w-2.5 rounded-full animate-pulse" style={{ backgroundColor: theme.accent }} />
            <span className="text-xs font-semibold tracking-wider text-slate-200">ICU-04</span>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wider ${theme.badge}`}>
              {theme.label} • {s.risk}%
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button onClick={() => setSoundOn((v) => !v)} className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] hover:bg-white/10">
              {soundOn ? '🔔 Alert ON' : '🔕 Mute'}
            </button>
            <button onClick={speakSummary} className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] hover:bg-white/10">
              🗣️ Speak
            </button>
            <button onClick={exportHandover} className="rounded-lg border border-cyan-400/30 bg-cyan-500/15 px-2 py-1 text-[11px] text-cyan-200 hover:bg-cyan-500/25">
              📄 Export
            </button>
            <button onClick={() => setOpen((v) => !v)} className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] hover:bg-white/10">
              {open ? 'Hide' : 'Cockpit'}
            </button>
          </div>
        </div>

        {open && (
          <div className="border-t border-white/10 p-3 space-y-2.5">
            {/* 1-Tap Scenario Presets */}
            <div className="grid grid-cols-4 gap-1.5">
              {(Object.keys(SCENARIOS) as PresetKey[]).map((key) => (
                <button
                  key={key}
                  onClick={() => setPreset(key)}
                  className={`rounded-lg px-2 py-1.5 text-[11px] font-medium transition ${
                    preset === key ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50' : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'
                  }`}
                >
                  {SCENARIOS[key].label}
                </button>
              ))}
            </div>

            {/* Vitals + Micro Sparklines */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-1.5">
                <div>
                  <div className="text-[10px] text-slate-400">HR</div>
                  <div className="text-sm font-bold">{s.hr} <span className="text-[10px] font-normal text-slate-400">bpm</span></div>
                </div>
                <Sparkline data={s.sparkHr} color={theme.accent} />
              </div>
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-1.5">
                <div>
                  <div className="text-[10px] text-slate-400">SpO₂</div>
                  <div className="text-sm font-bold">{s.spo2}<span className="text-[10px] font-normal text-slate-400">%</span></div>
                </div>
                <Sparkline data={s.sparkSpo2} color="#38bdf8" />
              </div>
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-1.5">
                <div>
                  <div className="text-[10px] text-slate-400">MAP</div>
                  <div className="text-sm font-bold">{s.map} <span className="text-[10px] font-normal text-slate-400">mmHg</span></div>
                </div>
                <Sparkline data={s.sparkMap} color="#34d399" />
              </div>
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-1.5">
                <div>
                  <div className="text-[10px] text-slate-400">Lactate</div>
                  <div className="text-sm font-bold">{s.lactate} <span className="text-[10px] font-normal text-slate-400">mmol/L</span></div>
                </div>
                <Sparkline data={s.sparkLac} color="#fbbf24" />
              </div>
            </div>

            {/* Before / After Counterfactual Pill */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/30 px-3 py-1.5 text-[11px]">
              <span className="text-slate-300">
                <strong className="text-white">Simulated +30m:</strong>{' '}
                MAP {s.map} → <span className="text-emerald-300 font-semibold">{s.projectedMap} mmHg ▲</span>
                {' · '}
                Risk {s.risk}% → <span className="text-cyan-300 font-semibold">{s.projectedRisk}% ▼</span>
              </span>
              <span className="text-slate-400 truncate max-w-md">{s.note}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
