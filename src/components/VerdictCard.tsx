import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Building,
  DollarSign,
  TrendingUp,
} from 'lucide-react';
import { SimulationResults } from '../types';
import { formatCurrency, formatPercent } from '../utils/taxCalculator';

interface VerdictCardProps {
  results: SimulationResults;
  onOpenAiConsultant: () => void;
}

export const VerdictCard: React.FC<VerdictCardProps> = ({
  results,
  onOpenAiConsultant,
}) => {
  const {
    vereditoGeral,
    tituloVeredito,
    explicacaoVeredito,
    pontosChave,
    diferencaImposto,
    melhorCenarioFinanceiro,
    vantagemCompetitivaPercentual,
    inputs,
  } = results;

  const getVerdictTheme = () => {
    switch (vereditoGeral) {
      case 'hibrido':
        return {
          badge: 'Sistema Híbrido Vencedor',
          badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          borderClass: 'border-emerald-200 shadow-xs',
          bgGradient: 'bg-white',
          icon: <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0" />,
        };
      case 'hibrido_recomendado_b2b':
        return {
          badge: 'Migração Comercial Recomendada (B2B)',
          badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
          borderClass: 'border-blue-200 shadow-xs',
          bgGradient: 'bg-white',
          icon: <Building className="h-6 w-6 text-blue-600 shrink-0" />,
        };
      case 'unificado':
        return {
          badge: 'Simples Unificado Recomendado',
          badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
          borderClass: 'border-amber-200 shadow-xs',
          bgGradient: 'bg-white',
          icon: <ShieldCheck className="h-6 w-6 text-amber-600 shrink-0" />,
        };
      case 'revisar_estrategia':
      default:
        return {
          badge: 'Estratégia Híbrida / Revisão Fina',
          badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
          borderClass: 'border-teal-200 shadow-xs',
          bgGradient: 'bg-white',
          icon: <AlertTriangle className="h-6 w-6 text-teal-600 shrink-0" />,
        };
    }
  };

  const theme = getVerdictTheme();

  return (
    <div
      className={`${theme.bgGradient} border ${theme.borderClass} rounded-2xl p-6 sm:p-7 shadow-xs space-y-6 relative overflow-hidden`}
    >
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 shadow-xs">
            {theme.icon}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${theme.badgeClass}`}
              >
                {theme.badge}
              </span>
              <span className="text-xs text-slate-500">
                Horizontes 2027 (PEC 45 / PLP 68)
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-1.5 tracking-tight">
              {tituloVeredito}
            </h3>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenAiConsultant}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition transform active:scale-95 shrink-0"
        >
          <Sparkles className="h-4 w-4 text-blue-100 animate-pulse" />
          <span>Obter Parecer Técnico com IA</span>
        </button>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5">
        <p className="text-sm text-slate-800 leading-relaxed font-medium">
          {explicacaoVeredito}
        </p>

        <div className="mt-4 pt-3.5 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {pontosChave.map((ponto, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2 text-xs text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs"
            >
              <div className="h-1.5 w-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0"></div>
              <span>{ponto}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Checklist / Plano de Ação para 2027 */}
      <div className="border-t border-slate-200 pt-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
          Plano de Ação Recomendado para a Empresa:
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-600">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-2">
            <span className="font-bold text-blue-600 font-mono">01.</span>
            <span>
              <strong>Mapeamento de Insumos:</strong> Exija notas fiscais com destaque de IBS/CBS de todos os fornecedores de mercadorias, serviços, energia e software.
            </span>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-2">
            <span className="font-bold text-blue-600 font-mono">02.</span>
            <span>
              <strong>Pesquisa com Clientes PJ:</strong> Consulte seus principais compradores B2B para checar se eles exigirão crédito de 26,5% a partir de 2027.
            </span>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-2">
            <span className="font-bold text-blue-600 font-mono">03.</span>
            <span>
              <strong>Opção no Início do Ano-Calendário:</strong> A opção pelo regime híbrido deve ser formalizada anualmente até janeiro de 2027.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
