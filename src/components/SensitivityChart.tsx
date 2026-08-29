import React, { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ReferenceLine,
  BarChart,
  Bar,
  CartesianGrid,
} from 'recharts';
import { BarChart3, LineChart as LineChartIcon } from 'lucide-react';
import { SimulationResults } from '../types';
import { formatCurrency, formatPercent } from '../utils/taxCalculator';

interface SensitivityChartProps {
  results: SimulationResults;
}

export const SensitivityChart: React.FC<SensitivityChartProps> = ({ results }) => {
  const [chartType, setChartType] = useState<'line' | 'bar'>('line');
  const {
    inputs,
    cenario1,
    cenario2,
    pontoEquilibrioComprasPercentual,
    aliquotaEfetivaSimples,
    percentualConsumoDas,
  } = results;

  // Generate sensitivity curve dataset (0% to 100% purchases)
  const dataCurva = [];
  const faturamento = inputs.faturamentoMensal || 100000;
  const aliquotaIbs = inputs.aliquotaIbsCbs || 26.5;
  const dasResidual =
    faturamento *
    (aliquotaEfetivaSimples / 100) *
    ((100 - percentualConsumoDas) / 100);
  const impostoDasFixo = faturamento * (aliquotaEfetivaSimples / 100);

  for (let p = 0; p <= 100; p += 5) {
    const compras = (faturamento * p) / 100;
    const debitoIbs = faturamento * (aliquotaIbs / 100);
    const creditoIbs = compras * (aliquotaIbs / 100);
    const ibsLiquido = Math.max(0, debitoIbs - creditoIbs);
    const impostoHibrido = dasResidual + ibsLiquido;

    dataCurva.push({
      percentualCompras: `${p}%`,
      comprasValor: compras,
      unificado: Math.round(impostoDasFixo),
      hibrido: Math.round(impostoHibrido),
    });
  }

  // Data for bar breakdown
  const dataComposicao = [
    {
      cenario: 'Cenário 1: DAS Unificado',
      'DAS Integral': Math.round(cenario1.impostoTotal),
      'DAS Residual': 0,
      'IBS/CBS Líquido': 0,
    },
    {
      cenario: 'Cenário 2: Sistema Híbrido',
      'DAS Integral': 0,
      'DAS Residual': Math.round(cenario2.dasResidual),
      'IBS/CBS Líquido': Math.round(cenario2.ibsCbsLiquido),
    },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200 pb-3.5">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            Curva de Sensibilidade & Composição Tributária
          </h2>
          <p className="text-xs text-slate-500">
            Veja como a carga tributária varia conforme o volume de compras tributadas
          </p>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => setChartType('line')}
            className={`text-xs px-3 py-1 rounded-lg font-medium transition flex items-center gap-1.5 ${
              chartType === 'line'
                ? 'bg-white text-blue-600 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LineChartIcon className="h-3.5 w-3.5" />
            Curva de Sensibilidade
          </button>
          <button
            type="button"
            onClick={() => setChartType('bar')}
            className={`text-xs px-3 py-1 rounded-lg font-medium transition flex items-center gap-1.5 ${
              chartType === 'bar'
                ? 'bg-white text-blue-600 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Composição do Imposto
          </button>
        </div>
      </div>

      <div className="h-72 w-full pt-2">
        {chartType === 'line' ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={dataCurva}
              margin={{ top: 10, right: 20, left: 10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.8} />
              <XAxis
                dataKey="percentualCompras"
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
              />
              <YAxis
                stroke="#64748b"
                fontSize={11}
                tickFormatter={(val) => `R$ ${(val / 1000).toFixed(0)}k`}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#cbd5e1',
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  color: '#0f172a',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                }}
                formatter={(value: any) => [
                  formatCurrency(Number(value)),
                  '',
                ]}
                labelFormatter={(label) => `Compras: ${label} do Faturamento`}
              />
              <Legend
                verticalAlign="top"
                height={36}
                wrapperStyle={{ fontSize: '12px' }}
              />
              <ReferenceLine
                x={`${Math.round(pontoEquilibrioComprasPercentual / 5) * 5}%`}
                stroke="#2563eb"
                strokeDasharray="4 4"
                label={{
                  value: `Break-Even (~${pontoEquilibrioComprasPercentual.toFixed(0)}%)`,
                  fill: '#2563eb',
                  fontSize: 11,
                  position: 'top',
                }}
              />
              <Line
                type="monotone"
                dataKey="unificado"
                name="Cenário 1: DAS Unificado (Fixo)"
                stroke="#f59e0b"
                strokeWidth={2.5}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="hibrido"
                name="Cenário 2: Sistema Híbrido"
                stroke="#2563eb"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={dataComposicao}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.8} />
              <XAxis dataKey="cenario" stroke="#64748b" fontSize={12} tickLine={false} />
              <YAxis
                stroke="#64748b"
                fontSize={11}
                tickFormatter={(val) => `R$ ${(val / 1000).toFixed(0)}k`}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#cbd5e1',
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  color: '#0f172a',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                }}
                formatter={(value: any) => [formatCurrency(Number(value)), '']}
              />
              <Legend
                verticalAlign="top"
                height={36}
                wrapperStyle={{ fontSize: '12px' }}
              />
              <Bar dataKey="DAS Integral" stackId="a" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              <Bar dataKey="DAS Residual" stackId="a" fill="#0284c7" />
              <Bar dataKey="IBS/CBS Líquido" stackId="a" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <p className="text-[11px] text-slate-500 text-center pt-1 font-mono">
        💡 O ponto de interseção ({formatPercent(pontoEquilibrioComprasPercentual, 1)}) marca a virada onde o Sistema Híbrido se torna mais econômico em impostos.
      </p>
    </div>
  );
};
