import React from 'react';
import {
  Calculator,
  Sparkles,
  FileText,
  RotateCcw,
  Building2,
  HelpCircle,
} from 'lucide-react';
import { PRESET_PROFILES } from '../data/taxData';
import { PresetProfile, SimulationInputs } from '../types';

interface HeaderProps {
  onSelectPreset: (preset: PresetProfile) => void;
  onReset: () => void;
  onOpenAiConsultant: () => void;
  onOpenReport: () => void;
  onOpenGuide: () => void;
  currentInputs: SimulationInputs;
}

export const Header: React.FC<HeaderProps> = ({
  onSelectPreset,
  onReset,
  onOpenAiConsultant,
  onOpenReport,
  onOpenGuide,
}) => {
  return (
    <header className="border-b border-slate-200 bg-white/95 backdrop-blur-md sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* Logo and title */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-xs text-white">
              <Calculator className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                  Simulador Reforma Tributária
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                    IBS / CBS 2027
                  </span>
                </h1>
              </div>
              <p className="text-xs text-slate-500">
                Simples Nacional (LC 123) • Cenário 1 (DAS Unificado) vs Cenário 2 (Sistema Híbrido Não-Cumulativo)
              </p>
            </div>
          </div>

          {/* Actions & Presets */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Quick Presets Dropdown */}
            <div className="relative group">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-xs transition"
              >
                <Building2 className="h-3.5 w-3.5 text-blue-600" />
                <span>Carregar Exemplo</span>
              </button>

              <div className="hidden group-hover:block absolute right-0 mt-1 w-64 p-2 bg-white border border-slate-200 rounded-xl shadow-xl z-50 text-xs">
                <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Perfis Típicos de Empresas
                </p>
                <div className="space-y-1 mt-1">
                  {PRESET_PROFILES.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => onSelectPreset(preset)}
                      className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-50 text-slate-700 flex flex-col gap-0.5 transition"
                    >
                      <span className="font-semibold text-slate-900 flex items-center justify-between">
                        {preset.nome}
                        <span className="text-[10px] text-blue-600 font-normal">
                          {preset.categoria}
                        </span>
                      </span>
                      <span className="text-[11px] text-slate-500 line-clamp-1">
                        {preset.descricao}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* AI Consultant Trigger */}
            <button
              type="button"
              onClick={onOpenAiConsultant}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition transform active:scale-95"
            >
              <Sparkles className="h-3.5 w-3.5 text-blue-100 animate-pulse" />
              <span>Consultor IA</span>
            </button>

            {/* Dossier / Report */}
            <button
              type="button"
              onClick={onOpenReport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-xs transition"
              title="Gerar Dossiê Comparativo em PDF / Impressão"
            >
              <FileText className="h-3.5 w-3.5 text-slate-500" />
              <span className="hidden sm:inline">Dossiê</span>
            </button>

            {/* Guide modal */}
            <button
              type="button"
              onClick={onOpenGuide}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition"
              title="Guia da Reforma Tributária (PEC 45 / PLP 68)"
            >
              <HelpCircle className="h-4 w-4" />
            </button>

            {/* Reset */}
            <button
              type="button"
              onClick={onReset}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition"
              title="Restaurar valores padrão"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
