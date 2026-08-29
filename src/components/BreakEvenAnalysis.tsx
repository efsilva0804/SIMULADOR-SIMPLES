import React from 'react';
import { Target, ArrowRight, TrendingUp, CheckCircle, AlertTriangle, HelpCircle } from 'lucide-react';
import { SimulationResults } from '../types';
import { formatCurrency, formatPercent } from '../utils/taxCalculator';

interface BreakEvenAnalysisProps {
  results: SimulationResults;
}

export const BreakEvenAnalysis: React.FC<BreakEvenAnalysisProps> = ({ results }) => {
  const {
    inputs,
    pontoEquilibrioComprasValor,
    pontoEquilibrioComprasPercentual,
    comprasAtuaisPercentual,
    distanciaPontoEquilibrio,
    melhorCenarioFinanceiro,
    aliquotaEfetivaSimples,
    percentualConsumoDas,
  } = results;

  const isAcimaEquilibrio = inputs.comprasInsumos >= pontoEquilibrioComprasValor;
  const percentualBarra = Math.min(
    100,
    Math.max(0, (inputs.comprasInsumos / (inputs.faturamentoMensal || 1)) * 100)
  );
  const percentualEquilibrioBarra = Math.min(
    100,
    Math.max(0, pontoEquilibrioComprasPercentual)
  );

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200 pb-3.5">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <Target className="h-5 w-5 text-blue-600" />
            Análise do Ponto de Equilíbrio (Break-Even de Insumos)
          </h2>
          <p className="text-xs text-slate-500">
            Qual volume de compras com direito a crédito é necessário para o Sistema Híbrido empatar com o Simples tradicional?
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-50 border border-slate-200">
          <span className="text-slate-500">Meta de Compras:</span>
          <span className="text-blue-700 font-mono font-semibold">
            {formatPercent(pontoEquilibrioComprasPercentual, 1)} da receita
          </span>
        </div>
      </div>

      {/* Visual Gauge Bar */}
      <div className="space-y-3 bg-slate-50 p-4 sm:p-5 rounded-xl border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2">
          <div>
            <span className="text-slate-500 font-medium">Suas Compras Atuais:</span>{' '}
            <strong className="text-slate-900 font-mono text-sm">
              {formatCurrency(inputs.comprasInsumos)}
            </strong>{' '}
            <span className="text-teal-700 font-mono font-medium">
              ({comprasAtuaisPercentual.toFixed(1)}% do faturamento)
            </span>
          </div>

          <div>
            <span className="text-slate-500 font-medium">Ponto de Equilíbrio:</span>{' '}
            <strong className="text-blue-700 font-mono text-sm">
              {formatCurrency(pontoEquilibrioComprasValor)}
            </strong>{' '}
            <span className="text-blue-600 font-mono">
              ({pontoEquilibrioComprasPercentual.toFixed(1)}%)
            </span>
          </div>
        </div>

        {/* Progress bar container */}
        <div className="relative pt-6 pb-2">
          {/* Milestone marker for break-even */}
          <div
            className="absolute top-0 -translate-x-1/2 flex flex-col items-center z-10"
            style={{ left: `${percentualEquilibrioBarra}%` }}
          >
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-900 text-white font-mono shadow-xs">
              Empate ({pontoEquilibrioComprasPercentual.toFixed(0)}%)
            </span>
            <div className="w-0.5 h-6 bg-slate-900"></div>
          </div>

          <div className="h-4 bg-slate-200 rounded-full overflow-hidden relative">
            {/* Break-even background threshold */}
            <div
              className="absolute left-0 top-0 bottom-0 bg-rose-100 border-r-2 border-slate-900"
              style={{ width: `${percentualEquilibrioBarra}%` }}
            ></div>
            <div
              className="absolute top-0 bottom-0 right-0 bg-emerald-100"
              style={{ left: `${percentualEquilibrioBarra}%` }}
            ></div>

            {/* Current user progress bar */}
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                isAcimaEquilibrio
                  ? 'bg-emerald-600 shadow-xs'
                  : 'bg-amber-500'
              }`}
              style={{ width: `${Math.max(2, percentualBarra)}%` }}
            ></div>
          </div>

          <div className="flex justify-between text-[11px] text-slate-500 pt-1 font-mono">
            <span>R$ 0 (0%)</span>
            <span className="text-center font-medium">Zona Híbrida Vantajosa &rarr;</span>
            <span>{formatCurrency(inputs.faturamentoMensal)} (100%)</span>
          </div>
        </div>
      </div>

      {/* Diagnostics explanation */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1">
        <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Posição da Sua Empresa
          </span>
          <div className="mt-2 flex items-center gap-2">
            {isAcimaEquilibrio ? (
              <>
                <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
                <div>
                  <span className="text-sm font-bold text-emerald-700 block">
                    Acima do Break-Even
                  </span>
                  <span className="text-[11px] text-slate-600">
                    +{formatCurrency(distanciaPontoEquilibrio)} em compras além do necessário.
                  </span>
                </div>
              </>
            ) : (
              <>
                <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
                <div>
                  <span className="text-sm font-bold text-amber-800 block">
                    Abaixo do Break-Even
                  </span>
                  <span className="text-[11px] text-slate-600">
                    Faltam {formatCurrency(Math.abs(distanciaPontoEquilibrio))} em compras para empatar o imposto.
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Fórmula do Ponto de Equilíbrio
          </span>
          <div className="mt-1 text-xs text-slate-800 font-mono">
            Compras = Fat &times; [1 - (Alíq.DAS &times; %Consumo / 26,5%)]
          </div>
          <span className="text-[10px] text-slate-500 block mt-1">
            Considera alíquota efetiva de {aliquotaEfetivaSimples.toFixed(2)}% com {percentualConsumoDas}% de consumo no Anexo {inputs.anexo}.
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Conclusão Financeira
          </span>
          <p className="text-xs text-slate-700 mt-1">
            {isAcimaEquilibrio ? (
              <strong className="text-emerald-700 font-semibold">
                O Sistema Híbrido é vantajoso mesmo sem considerar o ganho de competitividade B2B!
              </strong>
            ) : (
              <span>
                Para economizar imposto puro no Híbrido, sua margem de compras precisaria ser superior a{' '}
                <strong className="text-amber-800 font-semibold">{pontoEquilibrioComprasPercentual.toFixed(1)}%</strong>.
              </span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};
