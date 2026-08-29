import React from 'react';
import {
  TrendingDown,
  TrendingUp,
  Receipt,
  Percent,
  CreditCard,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { SimulationResults } from '../types';
import { formatCurrency, formatPercent } from '../utils/taxCalculator';

interface SummaryCardsProps {
  results: SimulationResults;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({ results }) => {
  const {
    cenario1,
    cenario2,
    diferencaImposto,
    diferencaImpostoPercentual,
    melhorCenarioFinanceiro,
    vantagemCompetitivaPercentual,
    vantagemCompetitivaClienteB2B,
  } = results;

  const isHibridoMaisBarato = melhorCenarioFinanceiro === 'cenario2';
  const isUnificadoMaisBarato = melhorCenarioFinanceiro === 'cenario1';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      {/* CARD 1: Imposto Total a Pagar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs relative overflow-hidden flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Receipt className="h-3.5 w-3.5 text-blue-600" />
              Imposto Mensal Total
            </span>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                isHibridoMaisBarato
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border border-amber-200'
              }`}
            >
              {isHibridoMaisBarato ? (
                <>
                  <TrendingDown className="h-3 w-3 text-emerald-600" /> Híbrido
                  Economiza
                </>
              ) : isUnificadoMaisBarato ? (
                <>
                  <TrendingDown className="h-3 w-3 text-amber-600" /> Unificado
                  Economiza
                </>
              ) : (
                'Empate Tributário'
              )}
            </span>
          </div>

          <div className="mt-3 space-y-2">
            <div>
              <div className="text-xs text-slate-500">
                Cenário 1 (DAS Unificado):
              </div>
              <div className="text-lg font-bold text-slate-900 font-mono">
                {formatCurrency(cenario1.impostoTotal)}
              </div>
            </div>

            <div className="pt-1 border-t border-slate-100">
              <div className="text-xs text-slate-500">
                Cenário 2 (Sistema Híbrido):
              </div>
              <div
                className={`text-lg font-bold font-mono ${
                  isHibridoMaisBarato
                    ? 'text-emerald-600'
                    : isUnificadoMaisBarato
                    ? 'text-rose-600'
                    : 'text-slate-900'
                }`}
              >
                {formatCurrency(cenario2.impostoTotal)}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-600 font-medium">
          {diferencaImposto === 0 ? (
            'Ambos os regimes geram a mesma carga'
          ) : isHibridoMaisBarato ? (
            <span className="text-emerald-700 font-semibold">
              Economia de {formatCurrency(Math.abs(diferencaImposto))} (
              {Math.abs(diferencaImpostoPercentual).toFixed(1)}%) no Híbrido
            </span>
          ) : (
            <span className="text-amber-800 font-semibold">
              DAS Unificado é {formatCurrency(Math.abs(diferencaImposto))} mais
              barato para a empresa
            </span>
          )}
        </div>
      </div>

      {/* CARD 2: Alíquota Efetiva Real */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs relative overflow-hidden flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Percent className="h-3.5 w-3.5 text-teal-600" />
              Carga Efetiva Real (%)
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              Sobre Faturamento
            </span>
          </div>

          <div className="mt-3 space-y-2">
            <div>
              <div className="text-xs text-slate-500">Cenário 1 (DAS):</div>
              <div className="text-lg font-bold text-slate-900 font-mono">
                {formatPercent(cenario1.aliquotaEfetivaReal, 2)}
              </div>
            </div>

            <div className="pt-1 border-t border-slate-100">
              <div className="text-xs text-slate-500">Cenário 2 (Híbrido):</div>
              <div
                className={`text-lg font-bold font-mono ${
                  cenario2.aliquotaEfetivaReal <= cenario1.aliquotaEfetivaReal
                    ? 'text-teal-700'
                    : 'text-amber-700'
                }`}
              >
                {formatPercent(cenario2.aliquotaEfetivaReal, 2)}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-600">
          {cenario2.aliquotaEfetivaReal < cenario1.aliquotaEfetivaReal ? (
            <span className="text-teal-700 font-medium">
              {(
                cenario1.aliquotaEfetivaReal - cenario2.aliquotaEfetivaReal
              ).toFixed(2)}
              % a menos de carga efetiva
            </span>
          ) : (
            <span>
              Híbrido tem DAS residual de{' '}
              {formatCurrency(cenario2.dasResidual)} + IBS/CBS líquido
            </span>
          )}
        </div>
      </div>

      {/* CARD 3: Crédito Gerado ao Cliente B2B */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs relative overflow-hidden flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <CreditCard className="h-3.5 w-3.5 text-blue-600" />
              Crédito p/ Cliente PJ
            </span>
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
              Fator B2B
            </span>
          </div>

          <div className="mt-3 space-y-2">
            <div>
              <div className="text-xs text-slate-500">
                No DAS ({formatPercent(cenario1.aliquotaCreditoCliente, 1)}):
              </div>
              <div className="text-base font-bold text-slate-700 font-mono">
                {formatCurrency(cenario1.creditoGeradoParaCliente)}
              </div>
            </div>

            <div className="pt-1 border-t border-slate-100">
              <div className="text-xs text-slate-500">
                No Híbrido ({formatPercent(cenario2.aliquotaCreditoCliente, 1)}
                ):
              </div>
              <div className="text-base font-bold text-blue-600 font-mono flex items-center justify-between">
                <span>
                  {formatCurrency(cenario2.creditoGeradoParaCliente)}
                </span>
                <span className="text-xs font-semibold text-emerald-700">
                  + {formatPercent(vantagemCompetitivaPercentual, 1)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-blue-900 font-medium">
          Cliente PJ recupera{' '}
          <strong className="text-slate-900 font-bold">
            {formatCurrency(vantagemCompetitivaClienteB2B)}
          </strong>{' '}
          a mais em créditos no Híbrido.
        </div>
      </div>

      {/* CARD 4: Custo Líquido para o Cliente Corporativo */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs relative overflow-hidden flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <ShoppingBag className="h-3.5 w-3.5 text-indigo-600" />
              Custo Líquido Cliente B2B
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              (Base R$ 100)
            </span>
          </div>

          <div className="mt-3 space-y-2">
            <div>
              <div className="text-xs text-slate-500">
                Comprando do Simples DAS:
              </div>
              <div className="text-base font-bold text-rose-700 font-mono">
                R${' '}
                {(100 - cenario1.aliquotaCreditoCliente).toFixed(2)}
              </div>
            </div>

            <div className="pt-1 border-t border-slate-100">
              <div className="text-xs text-slate-500">
                Comprando do Híbrido:
              </div>
              <div className="text-base font-bold text-emerald-700 font-mono">
                R${' '}
                {(100 - cenario2.aliquotaCreditoCliente).toFixed(2)}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-600">
          <span className="text-emerald-700 font-semibold flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-emerald-600 shrink-0" />
            No Híbrido seu produto fica {vantagemCompetitivaPercentual.toFixed(1)}% mais barato para empresas!
          </span>
        </div>
      </div>
    </div>
  );
};
