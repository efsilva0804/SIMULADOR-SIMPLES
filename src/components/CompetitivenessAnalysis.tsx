import React from 'react';
import {
  ShieldAlert,
  Flame,
  Users,
  Briefcase,
  AlertOctagon,
  ArrowRight,
  TrendingDown,
  CheckCircle2,
  DollarSign,
} from 'lucide-react';
import { SimulationResults } from '../types';
import { formatCurrency, formatPercent } from '../utils/taxCalculator';

interface CompetitivenessAnalysisProps {
  results: SimulationResults;
}

export const CompetitivenessAnalysis: React.FC<CompetitivenessAnalysisProps> = ({
  results,
}) => {
  const {
    inputs,
    cenario1,
    cenario2,
    vantagemCompetitivaPercentual,
    vantagemCompetitivaClienteB2B,
  } = results;

  const precoVendaExemplo = 10000;
  const creditoCenario1Exemplo =
    (precoVendaExemplo * cenario1.aliquotaCreditoCliente) / 100;
  const creditoCenario2Exemplo =
    (precoVendaExemplo * cenario2.aliquotaCreditoCliente) / 100;
  const custoClienteCenario1Exemplo = precoVendaExemplo - creditoCenario1Exemplo;
  const custoClienteCenario2Exemplo = precoVendaExemplo - creditoCenario2Exemplo;
  const diferencaCustoCliente =
    custoClienteCenario1Exemplo - custoClienteCenario2Exemplo;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-6">
      <div className="border-b border-slate-200 pb-3.5">
        <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
          <Users className="h-5 w-5 text-blue-600" />
          Análise de Competitividade Comercial & Pilares Estratégicos
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Entenda como a decisão entre os regimes afeta a percepção de preço pelos seus clientes PJ e PF
        </p>
      </div>

      {/* Simulação Prática do Preço aos Olhos do Cliente B2B */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-900 flex items-center gap-1.5">
              <DollarSign className="h-4 w-4 text-blue-600" />
              Simulação Prática: Nota Fiscal de {formatCurrency(precoVendaExemplo)}
            </span>
            <p className="text-xs text-slate-500">
              Veja quanto um cliente no Lucro Real ou Presumido realmente gasta ao comprar da sua empresa:
            </p>
          </div>

          <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-blue-50 text-blue-700 border border-blue-200">
            Diferença Real: {formatCurrency(diferencaCustoCliente)} ({vantagemCompetitivaPercentual.toFixed(1)}%)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {/* Cenário 1 aos olhos do cliente */}
          <div className="p-4 rounded-xl bg-white border border-rose-200 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">
                Se você ficar no Simples Unificado:
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                Menos Crédito
              </span>
            </div>

            <div className="space-y-1 text-xs text-slate-700 font-mono">
              <div className="flex justify-between">
                <span>Valor na Nota Fiscal:</span>
                <span>{formatCurrency(precoVendaExemplo)}</span>
              </div>
              <div className="flex justify-between text-rose-700 font-medium">
                <span>
                  (-) Crédito de IBS/CBS ({formatPercent(cenario1.aliquotaCreditoCliente, 1)}):
                </span>
                <span>- {formatCurrency(creditoCenario1Exemplo)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-100 font-bold text-slate-900 text-sm">
                <span>Custo Real p/ Cliente PJ:</span>
                <span className="text-rose-700">{formatCurrency(custoClienteCenario1Exemplo)}</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 pt-1">
              ⚠️ O cliente PJ só consegue abater{' '}
              <strong className="text-slate-800">{formatPercent(cenario1.aliquotaCreditoCliente, 1)}</strong>. Na prática, o seu produto/serviço custa mais caro para ele.
            </p>
          </div>

          {/* Cenário 2 aos olhos do cliente */}
          <div className="p-4 rounded-xl bg-white border border-emerald-200 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">
                Se você optar pelo Sistema Híbrido:
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                Crédito Integral
              </span>
            </div>

            <div className="space-y-1 text-xs text-slate-700 font-mono">
              <div className="flex justify-between">
                <span>Valor na Nota Fiscal:</span>
                <span>{formatCurrency(precoVendaExemplo)}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-bold">
                <span>
                  (-) Crédito de IBS/CBS ({inputs.aliquotaIbsCbs}%):
                </span>
                <span>- {formatCurrency(creditoCenario2Exemplo)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-100 font-bold text-slate-900 text-sm">
                <span>Custo Real p/ Cliente PJ:</span>
                <span className="text-emerald-700">{formatCurrency(custoClienteCenario2Exemplo)}</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 pt-1">
              ✅ O cliente PJ abate{' '}
              <strong className="text-emerald-700">{inputs.aliquotaIbsCbs}%</strong> integralmente na apuração dele. Ele economiza{' '}
              <strong className="text-slate-900 font-bold">{formatCurrency(diferencaCustoCliente)}</strong> comprando de você!
            </p>
          </div>
        </div>
      </div>

      {/* 3 Pilares Fundamentais do Simulador */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Pilar 1: O "Susto" da Alíquota */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center gap-2 text-amber-700">
              <Flame className="h-4 w-4 shrink-0" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800">
                1. O "Susto" da Alíquota
              </h3>
            </div>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              No Sistema Híbrido, a alíquota nominal de <strong>26,5%</strong> assusta quando comparada aos 6% ou 10% do Simples. Porém, o imposto real é apenas a <em>diferença entre débitos e créditos</em> (não-cumulatividade), somado ao DAS residual reduzido.
            </p>
          </div>
          <div className="text-[11px] text-slate-600 p-2.5 rounded-lg bg-white border border-slate-200 font-mono shadow-xs">
            Sua carga real no Híbrido: <strong className="text-teal-700">{cenario2.aliquotaEfetivaReal.toFixed(2)}%</strong> (bem abaixo dos 26,5% nominais).
          </div>
        </div>

        {/* Pilar 2: O Fator B2B */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center gap-2 text-blue-700">
              <Briefcase className="h-4 w-4 shrink-0" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-800">
                2. O Fator B2B
              </h3>
            </div>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Grandes empresas e indústrias tomam crédito sobre todas as compras. Se você fornecer no Simples Unificado gerando apenas {cenario1.aliquotaCreditoCliente.toFixed(1)}% de crédito, seu cliente terá um custo oculto de ~20% e poderá trocar você por um concorrente no regime regular.
            </p>
          </div>
          <div className="text-[11px] text-slate-600 p-2.5 rounded-lg bg-white border border-slate-200 font-mono shadow-xs">
            Vendas B2B atuais: <strong className="text-blue-700">{inputs.percentualB2B}%</strong> do faturamento.
          </div>
        </div>

        {/* Pilar 3: Insumos vs Folha */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center gap-2 text-emerald-700">
              <AlertOctagon className="h-4 w-4 shrink-0" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                3. Estrutura de Insumos / Folha
              </h3>
            </div>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Empresas de serviços que gastam a maior parte do orçamento com folha de pagamento de funcionários ou pró-labore <strong>não geram crédito de IBS/CBS</strong> sobre salários. Nesses casos, o Simples Unificado costuma ser financeiramente mais vantajoso.
            </p>
          </div>
          <div className="text-[11px] text-slate-600 p-2.5 rounded-lg bg-white border border-slate-200 font-mono shadow-xs">
            Compras com crédito: <strong className="text-teal-700">{((inputs.comprasInsumos / inputs.faturamentoMensal) * 100).toFixed(1)}%</strong> da receita.
          </div>
        </div>
      </div>
    </div>
  );
};
