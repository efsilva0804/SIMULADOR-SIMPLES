import React from 'react';
import { Table, CheckCircle2, ArrowRight, ShieldAlert, Sparkles, HelpCircle } from 'lucide-react';
import { SimulationResults } from '../types';
import { formatCurrency, formatPercent } from '../utils/taxCalculator';

interface ComparisonTableProps {
  results: SimulationResults;
}

export const ComparisonTable: React.FC<ComparisonTableProps> = ({ results }) => {
  const {
    inputs,
    cenario1,
    cenario2,
    diferencaImposto,
    melhorCenarioFinanceiro,
    aliquotaEfetivaSimples,
    percentualConsumoDas,
  } = results;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200 pb-3.5">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <Table className="h-5 w-5 text-blue-600" />
            Tabela Comparativa Detalhada (2027)
          </h2>
          <p className="text-xs text-slate-500">
            Decomposição tributária passo a passo entre o Regime Unificado e o Sistema Híbrido
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">
            Alíquota IBS/CBS: <strong className="text-blue-700 font-mono font-semibold">{inputs.aliquotaIbsCbs}%</strong>
          </span>
          <span className="text-slate-300">•</span>
          <span className="text-xs text-slate-500">
            Consumo no DAS: <strong className="text-teal-700 font-mono font-semibold">{percentualConsumoDas}%</strong>
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[11px]">
                Componente Tributário
              </th>
              <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[11px] text-slate-800">
                Cenário 1: Simples Unificado (DAS)
              </th>
              <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[11px] text-blue-900">
                Cenário 2: Sistema Híbrido (IBS/CBS por Fora)
              </th>
              <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[11px] text-right">
                Impacto Comparativo
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono text-slate-700">
            {/* Linha 1: Faturamento */}
            <tr className="hover:bg-slate-50 transition">
              <td className="py-3 px-4 font-sans font-medium text-slate-900">
                Faturamento Mensal Bruto
              </td>
              <td className="py-3 px-4 font-semibold text-slate-900">
                {formatCurrency(inputs.faturamentoMensal)}
              </td>
              <td className="py-3 px-4 font-semibold text-slate-900">
                {formatCurrency(inputs.faturamentoMensal)}
              </td>
              <td className="py-3 px-4 text-right text-slate-500 font-sans text-[11px]">
                Base idêntica
              </td>
            </tr>

            {/* Linha 2: Compras / Insumos */}
            <tr className="hover:bg-slate-50 transition">
              <td className="py-3 px-4 font-sans font-medium text-slate-900">
                Compras e Insumos Tributados
              </td>
              <td className="py-3 px-4 text-slate-600">
                {formatCurrency(inputs.comprasInsumos)}
                <span className="text-[10px] block font-sans text-slate-400">
                  (Não gera crédito p/ empresa)
                </span>
              </td>
              <td className="py-3 px-4 text-teal-800 font-semibold">
                {formatCurrency(inputs.comprasInsumos)}
                <span className="text-[10px] block font-sans text-emerald-700">
                  (Gera crédito de {inputs.aliquotaIbsCbs}%)
                </span>
              </td>
              <td className="py-3 px-4 text-right text-slate-500 font-sans text-[11px]">
                {((inputs.comprasInsumos / inputs.faturamentoMensal) * 100).toFixed(1)}% da receita
              </td>
            </tr>

            {/* Linha 3: DAS (Original vs Residual) */}
            <tr className="hover:bg-slate-50 transition">
              <td className="py-3 px-4 font-sans font-medium text-slate-900">
                DAS (Documento de Arrecadação do Simples)
              </td>
              <td className="py-3 px-4">
                <span className="text-slate-900 font-bold">
                  {formatCurrency(cenario1.impostoTotal)}
                </span>
                <span className="text-[10px] block text-slate-500 font-sans">
                  Alíquota efetiva: {formatPercent(aliquotaEfetivaSimples, 2)}
                </span>
              </td>
              <td className="py-3 px-4">
                <span className="text-slate-800 font-bold">
                  {formatCurrency(cenario2.dasResidual)}
                </span>
                <span className="text-[10px] block text-emerald-700 font-sans">
                  DAS residual sem PIS/COFINS/ICMS/ISS (-{percentualConsumoDas}%)
                </span>
              </td>
              <td className="py-3 px-4 text-right text-emerald-700 font-sans font-medium text-[11px]">
                DAS reduz em {formatCurrency(cenario1.impostoTotal - cenario2.dasResidual)}
              </td>
            </tr>

            {/* Linha 4: Débito IBS/CBS */}
            <tr className="hover:bg-slate-50 transition bg-slate-50/40">
              <td className="py-3 px-4 font-sans font-medium text-slate-900">
                Débito de IBS/CBS sobre Vendas ({inputs.aliquotaIbsCbs}%)
              </td>
              <td className="py-3 px-4 text-slate-500">
                R$ 0,00
                <span className="text-[10px] block text-slate-400 font-sans">
                  (Incluso dentro do DAS)
                </span>
              </td>
              <td className="py-3 px-4 text-rose-700 font-semibold">
                + {formatCurrency(cenario2.debitoIbsCbs)}
              </td>
              <td className="py-3 px-4 text-right text-slate-500 font-sans text-[11px]">
                Incide 26,5% sobre faturamento
              </td>
            </tr>

            {/* Linha 5: Crédito IBS/CBS sobre Compras */}
            <tr className="hover:bg-slate-50 transition bg-slate-50/40">
              <td className="py-3 px-4 font-sans font-medium text-slate-900">
                Crédito de IBS/CBS sobre Insumos ({inputs.aliquotaIbsCbs}%)
              </td>
              <td className="py-3 px-4 text-slate-500">
                R$ 0,00
                <span className="text-[10px] block text-slate-400 font-sans">
                  (Simples tradicional não toma crédito)
                </span>
              </td>
              <td className="py-3 px-4 text-emerald-700 font-bold">
                - {formatCurrency(cenario2.creditoIbsCbsCompras)}
              </td>
              <td className="py-3 px-4 text-right text-emerald-700 font-sans font-medium text-[11px]">
                Abate {formatCurrency(cenario2.creditoIbsCbsCompras)}
              </td>
            </tr>

            {/* Linha 6: IBS/CBS Líquido */}
            <tr className="hover:bg-slate-50 transition bg-slate-50/40">
              <td className="py-3 px-4 font-sans font-medium text-slate-900">
                IBS / CBS Líquido a Recolher (por fora)
              </td>
              <td className="py-3 px-4 text-slate-500">
                R$ 0,00
              </td>
              <td className="py-3 px-4 text-amber-800 font-semibold">
                {formatCurrency(cenario2.ibsCbsLiquido)}
              </td>
              <td className="py-3 px-4 text-right text-slate-500 font-sans text-[11px]">
                (Débito - Crédito)
              </td>
            </tr>

            {/* Linha 7: Imposto Total Consolidado */}
            <tr className="hover:bg-slate-100/70 transition bg-slate-100/50 border-t-2 border-slate-300">
              <td className="py-3.5 px-4 font-sans font-bold text-slate-900 text-sm">
                IMPOSTO TOTAL A PAGAR NO MÊS
              </td>
              <td className="py-3.5 px-4 text-slate-900 font-bold text-base">
                {formatCurrency(cenario1.impostoTotal)}
                <span className="text-xs block text-slate-500 font-sans font-normal">
                  Carga: {formatPercent(cenario1.aliquotaEfetivaReal, 2)}
                </span>
              </td>
              <td className="py-3.5 px-4 font-bold text-base">
                <span
                  className={
                    melhorCenarioFinanceiro === 'cenario2'
                      ? 'text-emerald-700'
                      : 'text-amber-800'
                  }
                >
                  {formatCurrency(cenario2.impostoTotal)}
                </span>
                <span className="text-xs block text-slate-500 font-sans font-normal">
                  Carga: {formatPercent(cenario2.aliquotaEfetivaReal, 2)}
                </span>
              </td>
              <td className="py-3.5 px-4 text-right font-sans">
                {diferencaImposto === 0 ? (
                  <span className="text-slate-500 font-semibold">Empate</span>
                ) : diferencaImposto < 0 ? (
                  <span className="text-emerald-700 font-bold block">
                    Híbrido economiza {formatCurrency(Math.abs(diferencaImposto))}
                  </span>
                ) : (
                  <span className="text-amber-800 font-bold block">
                    DAS economiza {formatCurrency(diferencaImposto)}
                  </span>
                )}
              </td>
            </tr>

            {/* Linha 8: Crédito Transferido ao Cliente PJ */}
            <tr className="hover:bg-blue-50/50 transition bg-blue-50/30 border-t border-blue-200">
              <td className="py-3 px-4 font-sans font-medium text-blue-900 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                Crédito Fiscal Gerado ao Cliente B2B
              </td>
              <td className="py-3 px-4 text-slate-700">
                {formatCurrency(cenario1.creditoGeradoParaCliente)}
                <span className="text-[10px] block text-slate-500 font-sans">
                  Apenas {formatPercent(cenario1.aliquotaCreditoCliente, 2)} de crédito
                </span>
              </td>
              <td className="py-3 px-4 text-blue-800 font-bold">
                {formatCurrency(cenario2.creditoGeradoParaCliente)}
                <span className="text-[10px] block text-blue-700 font-sans">
                  Crédito cheio de {formatPercent(cenario2.aliquotaCreditoCliente, 2)}
                </span>
              </td>
              <td className="py-3 px-4 text-right text-blue-700 font-sans font-semibold text-[11px]">
                +{formatCurrency(cenario2.creditoGeradoParaCliente - cenario1.creditoGeradoParaCliente)} para o cliente
              </td>
            </tr>

            {/* Linha 9: Custo Líquido para o Cliente B2B */}
            <tr className="hover:bg-blue-50/50 transition bg-blue-50/30">
              <td className="py-3 px-4 font-sans font-medium text-blue-900">
                Custo Líquido Real para o Cliente B2B
              </td>
              <td className="py-3 px-4 text-rose-700 font-semibold">
                {formatCurrency(cenario1.custoLiquidoClienteB2B)}
                <span className="text-[10px] block text-rose-600 font-sans">
                  (R$ {(100 - cenario1.aliquotaCreditoCliente).toFixed(2)} por R$ 100)
                </span>
              </td>
              <td className="py-3 px-4 text-emerald-700 font-bold">
                {formatCurrency(cenario2.custoLiquidoClienteB2B)}
                <span className="text-[10px] block text-emerald-600 font-sans">
                  (R$ {(100 - cenario2.aliquotaCreditoCliente).toFixed(2)} por R$ 100)
                </span>
              </td>
              <td className="py-3 px-4 text-right text-emerald-700 font-sans font-bold text-[11px]">
                Seu produto fica {(cenario2.aliquotaCreditoCliente - cenario1.aliquotaCreditoCliente).toFixed(1)}% mais barato para PJ
              </td>
            </tr>

            {/* Linha 10: Margem da Empresa */}
            <tr className="hover:bg-slate-50 transition">
              <td className="py-3 px-4 font-sans font-medium text-slate-900">
                Resultado Operacional da Empresa (Receita - Impostos - Compras)
              </td>
              <td className="py-3 px-4 text-slate-700 font-semibold">
                {formatCurrency(cenario1.margemLiquidaAposImpostos)}
                <span className="text-[10px] block text-slate-500 font-sans">
                  Margem: {((cenario1.margemLiquidaAposImpostos / inputs.faturamentoMensal) * 100).toFixed(1)}%
                </span>
              </td>
              <td className="py-3 px-4 text-slate-700 font-semibold">
                {formatCurrency(cenario2.margemLiquidaAposImpostos)}
                <span className="text-[10px] block text-slate-500 font-sans">
                  Margem: {((cenario2.margemLiquidaAposImpostos / inputs.faturamentoMensal) * 100).toFixed(1)}%
                </span>
              </td>
              <td className="py-3 px-4 text-right text-slate-500 font-sans text-[11px]">
                {cenario2.margemLiquidaAposImpostos >= cenario1.margemLiquidaAposImpostos ? (
                  <span className="text-emerald-700 font-semibold">+ {formatCurrency(cenario2.margemLiquidaAposImpostos - cenario1.margemLiquidaAposImpostos)}</span>
                ) : (
                  <span className="text-amber-800 font-semibold">- {formatCurrency(cenario1.margemLiquidaAposImpostos - cenario2.margemLiquidaAposImpostos)}</span>
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
