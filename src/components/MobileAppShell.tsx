import React, { useState } from 'react';
import { AppBottomNav, type AppTab } from './AppBottomNav.js';
import type {
  PatientProfile,
  TelemetryVitals,
  LabValues,
  ClinicalScores,
  OrganTwinStatus,
  InterventionsState,
} from '../types/clinical.js';
import type { PatientTwinState } from '../data/mockPatients.js';
import { PatientHeader } from './cockpit/PatientHeader.js';
import { WaveformMonitor } from './telemetry/WaveformMonitor.js';
import { DigitalTwin3D } from './digitaltwin/DigitalTwin3D.js';
import { HolographicOrganViewport } from './digitaltwin/HolographicOrganViewport.js';
import { WhatIfSimulator } from './simulator/WhatIfSimulator.js';
import { SepsisRiskPanel } from './cockpit/SepsisRiskPanel.js';
import { Sparkles, Activity, Heart, Droplets } from 'lucide-react';

interface MobileAppShellProps {
  patients: PatientTwinState[];
  currentPatientId: string;
  onSelectPatient: (id: string) => void;
  patient: PatientProfile;
  vitals: TelemetryVitals;
  labs: LabValues;
  scores: ClinicalScores;
  organs: OrganTwinStatus[];
  currentInterventions: InterventionsState;
  onTriggerCrisis: (crisisType: 'crash' | 'fluid-challenge' | 'antibiotic' | 'normalize') => void;
  onRequestAiSepsisAnalysis: () => void;
  onRequestSimulationCritique: (
    simulatedVitals: TelemetryVitals,
    simulatedLabs: LabValues,
    appliedInterventions: InterventionsState
  ) => void;
  onApplySimulation: (
    newVitals: TelemetryVitals,
    newLabs: LabValues,
    appliedInterventions: InterventionsState
  ) => void;
  onResetToBaseline: () => void;
  isAiLoading: boolean;
}

export const MobileAppShell: React.FC<MobileAppShellProps> = ({
  patients,
  currentPatientId,
  onSelectPatient,
  patient,
  vitals,
  labs,
  scores,
  organs,
  currentInterventions,
  onTriggerCrisis,
  onRequestAiSepsisAnalysis,
  onRequestSimulationCritique,
  onApplySimulation,
  onResetToBaseline,
  isAiLoading,
}) => {
  const [activeTab, setActiveTab] = useState<AppTab>('beds');
  const [selectedOrganId, setSelectedOrganId] = useState<string | null>(null);
  const [twinView, setTwinView] = useState<'hologram' | 'procedural'>('hologram');

  return (
    <div className="fixed inset-0 flex flex-col bg-[#06090f] text-slate-100 overflow-hidden select-none">
      {/* Top Native App Bar */}
      <header className="shrink-0 h-14 px-4 flex items-center justify-between bg-[#090d16]/95 border-b border-white/10 backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <h1 className="text-sm font-bold tracking-wide text-white">Bio-TWIN ICU</h1>
        </div>
        <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-cyan-950/70 text-cyan-300 border border-cyan-800/60">
          {patient.bedNumber}: {patient.name.split(' ')[0]}
        </span>
      </header>

      {/* Scrollable App Body */}
      <main className="flex-1 overflow-y-auto overscroll-contain p-4 pb-24 space-y-4">
        {activeTab === 'beds' && (
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Active ICU Beds ({patients.length})
            </h2>
            {patients.map((p) => {
              const isSelected = p.profile.id === currentPatientId;
              const isCrit = p.vitals.map < 65 || p.labs.lactate >= 4.0;
              return (
                <button
                  key={p.profile.id}
                  type="button"
                  onClick={() => {
                    onSelectPatient(p.profile.id);
                    setActiveTab('monitor');
                  }}
                  className={`w-full text-left p-4 rounded-2xl border transition-all active:scale-[0.98] ${
                    isSelected
                      ? 'bg-cyan-950/40 border-cyan-500/60 shadow-lg shadow-cyan-950/30'
                      : 'bg-slate-900/70 border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          isCrit ? 'bg-red-500 animate-ping' : 'bg-emerald-400'
                        }`}
                      />
                      <span className="font-bold text-sm text-white">
                        {p.profile.bedNumber} — {p.profile.name}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                        isCrit
                          ? 'bg-red-950/80 text-red-300 border-red-800'
                          : 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
                      }`}
                    >
                      {isCrit ? 'CRITICAL' : 'STABLE'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mb-3 truncate">
                    {p.profile.admissionDiagnosis}
                  </p>
                  <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
                    <div className="bg-black/40 rounded-lg py-1.5 border border-white/5">
                      <Heart className="w-3 h-3 text-rose-400 mx-auto mb-0.5" />
                      <span className="text-white font-semibold">{Math.round(p.vitals.hr)}</span>
                      <span className="text-[10px] text-slate-500 ml-0.5">bpm</span>
                    </div>
                    <div className="bg-black/40 rounded-lg py-1.5 border border-white/5">
                      <Activity className="w-3 h-3 text-cyan-400 mx-auto mb-0.5" />
                      <span className="text-white font-semibold">{Math.round(p.vitals.map)}</span>
                      <span className="text-[10px] text-slate-500 ml-0.5">MAP</span>
                    </div>
                    <div className="bg-black/40 rounded-lg py-1.5 border border-white/5">
                      <Droplets className="w-3 h-3 text-amber-400 mx-auto mb-0.5" />
                      <span className="text-white font-semibold">{p.labs.lactate.toFixed(1)}</span>
                      <span className="text-[10px] text-slate-500 ml-0.5">Lac</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {activeTab === 'monitor' && (
          <div className="space-y-4">
            <PatientHeader
              patients={patients}
              currentPatientId={currentPatientId}
              onSelectPatient={onSelectPatient}
              patient={patient}
              vitals={vitals}
              onTriggerCrisis={onTriggerCrisis}
            />
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3">
              <WaveformMonitor vitals={vitals} />
            </div>
          </div>
        )}

        {activeTab === 'twin' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                3D Twin — {patient.bedNumber}
              </h2>
              <div className="flex bg-slate-900/90 border border-white/10 rounded-lg p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setTwinView('hologram')}
                  className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                    twinView === 'hologram' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
                  }`}
                >
                  3D Models
                </button>
                <button
                  type="button"
                  onClick={() => setTwinView('procedural')}
                  className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                    twinView === 'procedural' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
                  }`}
                >
                  Bio-Mesh
                </button>
              </div>
            </div>

            {twinView === 'hologram' ? (
              <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden min-h-[460px]">
                <HolographicOrganViewport
                  patient={patient}
                  vitals={vitals}
                  labs={labs}
                  scores={scores}
                  organs={organs}
                  selectedOrganId={selectedOrganId}
                  onSelectOrgan={setSelectedOrganId}
                />
              </div>
            ) : (
              <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden min-h-[420px]">
                <DigitalTwin3D
                  vitals={vitals}
                  organs={organs}
                  selectedOrganId={selectedOrganId}
                  onSelectOrgan={setSelectedOrganId}
                />
              </div>
            )}
          </div>
        )}

        {activeTab === 'infuse' && (
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Dosage & Infusion Simulator — {patient.bedNumber}
            </h2>
            <WhatIfSimulator
              patient={patient}
              vitals={vitals}
              labs={labs}
              currentInterventions={currentInterventions}
              onApplyInterventionsToTwin={onApplySimulation}
              onResetToBaseline={onResetToBaseline}
              onRequestSimulationAiCritique={onRequestSimulationCritique}
              isAiCritiqueLoading={isAiLoading}
            />
          </div>
        )}

        {activeTab === 'ai' && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={onRequestAiSepsisAnalysis}
              disabled={isAiLoading}
              className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-all disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              {isAiLoading ? 'Analyzing Telemetry...' : 'Run AI Sepsis Consult'}
            </button>
            <SepsisRiskPanel
              scores={scores}
              vitals={vitals}
              labs={labs}
              historyTimeline={[]}
              onRequestAiConsult={onRequestAiSepsisAnalysis}
              isAiLoading={isAiLoading}
            />
          </div>
        )}
      </main>

      <AppBottomNav activeTab={activeTab} onChangeTab={setActiveTab} />
    </div>
  );
};
