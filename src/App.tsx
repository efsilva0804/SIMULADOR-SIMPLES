import React, { useState, useMemo } from 'react';
import {
  Calculator,
  Table,
  Target,
  Users,
  BarChart3,
  Sparkles,
  FileText,
  HelpCircle,
  TrendingDown,
  ShieldCheck,
  Building,
  ArrowRight,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Header } from './components/Header';
import { InputPanel } from './components/InputPanel';
import { SummaryCards } from './components/SummaryCards';
import { ComparisonTable } from './components/ComparisonTable';
import { BreakEvenAnalysis } from './components/BreakEvenAnalysis';
import { CompetitivenessAnalysis } from './components/CompetitivenessAnalysis';
import { SensitivityChart } from './components/SensitivityChart';
import { VerdictCard } from './components/VerdictCard';
import { AiConsultantModal, Message as AiMessage } from './components/AiConsultantModal';
import { ExportReportModal } from './components/ExportReportModal';
import { GuideModal } from './components/GuideModal';
import { PresetProfile, SimulationInputs } from './types';
import { runSimulation } from './utils/taxCalculator';

const INITIAL_INPUTS: SimulationInputs = {
  faturamentoMensal: 100000,
  comprasInsumos: 45000,
  anexo: 'I',
  modoAliquota: 'manual',
  aliquotaEfetivaManual: 8.5,
  faturamento12Meses: 1200000,
  tipoCliente: 'b2b',
  percentualB2B: 80,
  aliquotaIbsCbs: 26.5,
};

export default function App() {
  const [inputs, setInputs] = useState<SimulationInputs>(INITIAL_INPUTS);
  const [activeTab, setActiveTab] = useState<'geral' | 'tabela' | 'breakeven' | 'competitividade' | 'graficos'>('geral');
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);
  const [aiMessages, setAiMessages] = useState<AiMessage[]>([]);

  // Real-time calculation
  const simulationResults = useMemo(() => {
    return runSimulation(inputs);
  }, [inputs]);

  const handleSelectPreset = (preset: PresetProfile) => {
    setInputs((prev) => {
      const updated = {
        ...prev,
        ...preset.inputs,
      };
      return updated;
    });

    // Trigger subtle confetti celebration if preset brings positive hybrid savings
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#10b981', '#06b6d4', '#3b82f6'],
    });
  };

  const handleReset = () => {
    setInputs(INITIAL_INPUTS);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Top Header */}
      <Header
        onSelectPreset={handleSelectPreset}
        onReset={handleReset}
        onOpenAiConsultant={() => setIsAiModalOpen(true)}
        onOpenReport={() => setIsReportModalOpen(true)}
        onOpenGuide={() => setIsGuideModalOpen(true)}
        currentInputs={inputs}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Quick Tabs / View Selector */}
        <div className="flex items-center justify-between flex-wrap gap-3 pb-1 border-b border-slate-200">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            {[
              { id: 'geral' as const, label: 'Visão Geral & Veredito', icon: ShieldCheck },
              { id: 'tabela' as const, label: 'Tabela Comparativa', icon: Table },
              { id: 'breakeven' as const, label: 'Ponto de Equilíbrio', icon: Target },
              { id: 'competitividade' as const, label: 'Fator B2B & Preço', icon: Users },
              { id: 'graficos' as const, label: 'Curva de Sensibilidade', icon: BarChart3 },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200 shadow-xs'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="text-xs text-slate-500 font-mono hidden md:flex items-center gap-2">
            <span>Ano-Base: <strong className="text-slate-900">2027</strong></span>
            <span>•</span>
            <span>Alíquota IBS/CBS: <strong className="text-blue-600 font-semibold">{inputs.aliquotaIbsCbs}%</strong></span>
          </div>
        </div>

        {/* Top KPI Cards (Always visible) */}
        <SummaryCards results={simulationResults} />

        {/* Two-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Interactive Inputs */}
          <div className="lg:col-span-5 space-y-6">
            <InputPanel inputs={inputs} onChange={setInputs} />
          </div>

          {/* Right Column: Dynamic Analysis Panels */}
          <div className="lg:col-span-7 space-y-6">
            {activeTab === 'geral' && (
              <>
                <VerdictCard
                  results={simulationResults}
                  onOpenAiConsultant={() => setIsAiModalOpen(true)}
                />
                <ComparisonTable results={simulationResults} />
                <BreakEvenAnalysis results={simulationResults} />
                <CompetitivenessAnalysis results={simulationResults} />
              </>
            )}

            {activeTab === 'tabela' && (
              <>
                <ComparisonTable results={simulationResults} />
                <VerdictCard
                  results={simulationResults}
                  onOpenAiConsultant={() => setIsAiModalOpen(true)}
                />
              </>
            )}

            {activeTab === 'breakeven' && (
              <>
                <BreakEvenAnalysis results={simulationResults} />
                <SensitivityChart results={simulationResults} />
                <VerdictCard
                  results={simulationResults}
                  onOpenAiConsultant={() => setIsAiModalOpen(true)}
                />
              </>
            )}

            {activeTab === 'competitividade' && (
              <>
                <CompetitivenessAnalysis results={simulationResults} />
                <ComparisonTable results={simulationResults} />
              </>
            )}

            {activeTab === 'graficos' && (
              <>
                <SensitivityChart results={simulationResults} />
                <BreakEvenAnalysis results={simulationResults} />
              </>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-xs text-slate-500 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <p>
            Simulador de Reforma Tributária Brasileira (PEC 45/2019, EC 132/2023, PLP 68/2024) para o Simples Nacional.
          </p>
          <div className="flex items-center gap-4 text-slate-600">
            <span>Alíquota estimada de 26,5%</span>
            <span>•</span>
            <span>Vigência a partir de 2027</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <AiConsultantModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        onOpenReport={() => setIsReportModalOpen(true)}
        results={simulationResults}
        messages={aiMessages}
        setMessages={setAiMessages}
      />

      <ExportReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        results={simulationResults}
        aiMessages={aiMessages}
      />

      <GuideModal
        isOpen={isGuideModalOpen}
        onClose={() => setIsGuideModalOpen(false)}
      />
    </div>
  );
}
