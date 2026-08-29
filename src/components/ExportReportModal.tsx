import React, { useState, useRef } from 'react';
import {
  FileText,
  X,
  Printer,
  Copy,
  Check,
  Building,
  DollarSign,
  TrendingDown,
  CheckCircle2,
  Download,
  Loader2,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { SimulationResults } from '../types';
import { formatCurrency, formatPercent } from '../utils/taxCalculator';
import { generateTaxReportPDF } from '../utils/pdfGenerator';
import { Message as AiMessage } from './AiConsultantModal';

interface ExportReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  results: SimulationResults;
  aiMessages: AiMessage[];
}

export const ExportReportModal: React.FC<ExportReportModalProps> = ({
  isOpen,
  onClose,
  results,
  aiMessages,
}) => {
  const [copied, setCopied] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const {
    inputs,
    cenario1,
    cenario2,
    pontoEquilibrioComprasValor,
    pontoEquilibrioComprasPercentual,
    diferencaImposto,
    melhorCenarioFinanceiro,
    vantagemCompetitivaPercentual,
    vantagemCompetitivaClienteB2B,
    tituloVeredito,
    explicacaoVeredito,
    pontosChave,
  } = results;

  if (!isOpen) return null;

  const dataComposicao = [
    {
      cenario: 'Cenário 1 (DAS)',
      'DAS Integral': cenario1.impostoTotal,
      'DAS Residual': 0,
      'IBS/CBS Líquido': 0,
    },
    {
      cenario: 'Cenário 2 (Híbrido)',
      'DAS Integral': 0,
      'DAS Residual': cenario2.dasResidual,
      'IBS/CBS Líquido': cenario2.ibsCbsLiquido,
    },
  ];

  const handleDownloadPDF = () => {
    setIsGeneratingPDF(true);
    try {
      const doc = generateTaxReportPDF(results, aiMessages);
      doc.save(`dossie-tributario-reforma-2027-anexo-${inputs.anexo}.pdf`);
    } catch (err) {
      console.error('Erro ao gerar PDF:', err);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopyMarkdown = () => {
    const markdown = `# DOSSIÊ COMPARATIVO: REFORMA TRIBUTÁRIA 2027 (IBS/CBS)
**Empresa do Simples Nacional (LC 123/2006)**
*Data da Simulação: ${new Date().toLocaleDateString('pt-BR')}*

---

## 1. DADOS DE ENTRADA
- **Faturamento Mensal Médio:** ${formatCurrency(inputs.faturamentoMensal)}
- **Compras / Insumos com Crédito:** ${formatCurrency(inputs.comprasInsumos)} (${((inputs.comprasInsumos / inputs.faturamentoMensal) * 100).toFixed(1)}% da receita)
- **Anexo do Simples:** Anexo ${inputs.anexo} (Alíquota Efetiva: ${formatPercent(results.aliquotaEfetivaSimples, 2)})
- **Destino das Vendas:** ${inputs.percentualB2B}% B2B (Empresas PJ) / ${100 - inputs.percentualB2B}% B2C (Consumidor Final)
- **Alíquota Padrão IBS/CBS Simulada:** ${inputs.aliquotaIbsCbs}%

---

## 2. RESULTADOS COMPARATIVOS
| Indicador | Cenário 1: DAS Unificado | Cenário 2: Sistema Híbrido | Impacto |
| :--- | :--- | :--- | :--- |
| **Imposto Total Mensal** | ${formatCurrency(cenario1.impostoTotal)} | ${formatCurrency(cenario2.impostoTotal)} | ${diferencaImposto < 0 ? `Economia de ${formatCurrency(Math.abs(diferencaImposto))}` : `Acréscimo de ${formatCurrency(diferencaImposto)}`} |
| **Carga Tributária Efetiva** | ${formatPercent(cenario1.aliquotaEfetivaReal, 2)} | ${formatPercent(cenario2.aliquotaEfetivaReal, 2)} | ${(cenario2.aliquotaEfetivaReal - cenario1.aliquotaEfetivaReal).toFixed(2)}% |
| **Crédito Gerado ao Cliente PJ** | ${formatCurrency(cenario1.creditoGeradoParaCliente)} (${formatPercent(cenario1.aliquotaCreditoCliente, 1)}) | ${formatCurrency(cenario2.creditoGeradoParaCliente)} (${formatPercent(cenario2.aliquotaCreditoCliente, 1)}) | +${formatCurrency(vantagemCompetitivaClienteB2B)} para o cliente |
| **Custo Líquido Cliente B2B (Base 100)** | R$ ${(100 - cenario1.aliquotaCreditoCliente).toFixed(2)} | R$ ${(100 - cenario2.aliquotaCreditoCliente).toFixed(2)} | Seu produto fica ${vantagemCompetitivaPercentual.toFixed(1)}% mais barato para empresas |

---

## 3. PONTO DE EQUILÍBRIO (BREAK-EVEN DE COMPRAS)
- **Volume de Compras Necessário:** ${formatCurrency(pontoEquilibrioComprasValor)}/mês (${formatPercent(pontoEquilibrioComprasPercentual, 1)} do faturamento)
- **Situação Atual:** ${inputs.comprasInsumos >= pontoEquilibrioComprasValor ? 'ACIMA do ponto de equilíbrio (Híbrido é vantajoso financeiramente)' : 'ABAIXO do ponto de equilíbrio (DAS Unificado economiza imposto puro)'}

---

## 4. VEREDITO ESTRATÉGICO
**${tituloVeredito}**
${explicacaoVeredito}

### Pontos Chave:
${pontosChave.map((p) => `- ${p}`).join('\n')}
`;

    navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white border border-slate-200 w-full max-w-4xl rounded-2xl shadow-xl flex flex-col max-h-[92vh] overflow-hidden">
        {/* Modal Top Actions */}
        <div className="p-4 sm:px-6 border-b border-slate-200 flex items-center justify-between bg-slate-50 print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-600" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              Dossiê Executivo de Planejamento Tributário (2027)
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition shadow-xs"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" /> Copiado!
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> Copiar Texto
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition shadow-xs"
              title="Abrir diálogo de impressão do navegador"
            >
              <Printer className="h-3.5 w-3.5" /> Imprimir
            </button>

            <button
              type="button"
              onClick={handleDownloadPDF}
              disabled={isGeneratingPDF}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition shadow-xs disabled:opacity-70 disabled:cursor-not-allowed"
              title="Gerar e baixar arquivo PDF estruturado"
            >
              {isGeneratingPDF ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Gerando PDF...
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" /> Baixar PDF
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable Report Body */}
        <div className="flex-1 overflow-y-auto bg-slate-100 print:bg-white">
          <div ref={contentRef} className="p-6 sm:p-8 space-y-6 bg-white text-slate-800 text-xs sm:text-sm font-sans">
            {/* Header */}
          <div className="border-b border-slate-200 print:border-black pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 print:text-black">
                Relatório de Simulação: Reforma Tributária 2027
              </h1>
              <p className="text-xs text-slate-500 print:text-gray-600 mt-0.5">
                Avaliação Comparativa Simples Nacional (LC 123) • Emenda Constitucional 132/2023 & PLP 68/2024
              </p>
            </div>
            <div className="text-right text-xs text-slate-500 print:text-gray-600 font-mono">
              <div>Data: {new Date().toLocaleDateString('pt-BR')}</div>
              <div>Simulador Tributário Especialista</div>
            </div>
          </div>

          {/* Section 1: Inputs */}
          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-blue-700 print:text-emerald-800 border-b border-slate-200 print:border-gray-300 pb-1">
              1. Premissas e Dados da Empresa
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 print:bg-gray-100 p-3.5 rounded-xl">
              <div>
                <span className="text-[11px] text-slate-500 print:text-gray-600 block">
                  Faturamento Mensal:
                </span>
                <strong className="text-slate-900 print:text-black font-mono">
                  {formatCurrency(inputs.faturamentoMensal)}
                </strong>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 print:text-gray-600 block">
                  Compras / Insumos:
                </span>
                <strong className="text-blue-700 print:text-black font-mono">
                  {formatCurrency(inputs.comprasInsumos)} (
                  {((inputs.comprasInsumos / inputs.faturamentoMensal) * 100).toFixed(1)}%)
                </strong>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 print:text-gray-600 block">
                  Anexo Simples:
                </span>
                <strong className="text-slate-900 print:text-black">
                  Anexo {inputs.anexo} ({formatPercent(results.aliquotaEfetivaSimples, 2)})
                </strong>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 print:text-gray-600 block">
                  Perfil de Clientes:
                </span>
                <strong className="text-slate-900 print:text-black">
                  {inputs.percentualB2B}% B2B / {100 - inputs.percentualB2B}% B2C
                </strong>
              </div>
            </div>
          </div>

          {/* Section 2: Results Table */}
          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-blue-700 print:text-emerald-800 border-b border-slate-200 print:border-gray-300 pb-1">
              2. Quadro Comparativo de Impostos (Mensal)
            </h2>
            <table className="w-full text-left text-xs border border-slate-200 print:border-gray-300">
              <thead className="bg-slate-50 print:bg-gray-200 text-slate-700 print:text-black">
                <tr>
                  <th className="p-2.5 font-bold">Métrica Tributária</th>
                  <th className="p-2.5 font-bold">Cenário 1: DAS Unificado</th>
                  <th className="p-2.5 font-bold">Cenário 2: Sistema Híbrido</th>
                  <th className="p-2.5 font-bold">Variação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 print:divide-gray-300 font-mono">
                <tr>
                  <td className="p-2.5 font-sans font-medium">DAS Residual / Original</td>
                  <td className="p-2.5">{formatCurrency(cenario1.impostoTotal)}</td>
                  <td className="p-2.5">{formatCurrency(cenario2.dasResidual)}</td>
                  <td className="p-2.5 text-blue-700 font-sans">
                    -{formatCurrency(cenario1.impostoTotal - cenario2.dasResidual)} no DAS
                  </td>
                </tr>
                <tr>
                  <td className="p-2.5 font-sans font-medium">IBS / CBS Líquido (Débito - Crédito)</td>
                  <td className="p-2.5">R$ 0,00</td>
                  <td className="p-2.5">{formatCurrency(cenario2.ibsCbsLiquido)}</td>
                  <td className="p-2.5 font-sans">Incidência 26,5%</td>
                </tr>
                <tr className="bg-slate-50 print:bg-gray-100 font-bold">
                  <td className="p-2.5 font-sans">IMPOSTO TOTAL RECOLHIDO</td>
                  <td className="p-2.5 text-slate-900 print:text-black">
                    {formatCurrency(cenario1.impostoTotal)} ({formatPercent(cenario1.aliquotaEfetivaReal, 2)})
                  </td>
                  <td className="p-2.5 text-blue-700 print:text-black">
                    {formatCurrency(cenario2.impostoTotal)} ({formatPercent(cenario2.aliquotaEfetivaReal, 2)})
                  </td>
                  <td className="p-2.5 font-sans">
                    {diferencaImposto < 0 ? (
                      <span className="text-emerald-700 font-bold">
                        Economia de {formatCurrency(Math.abs(diferencaImposto))}
                      </span>
                    ) : (
                      <span className="text-amber-700 font-bold">
                        +{formatCurrency(diferencaImposto)}
                      </span>
                    )}
                  </td>
                </tr>
                <tr>
                  <td className="p-2.5 font-sans font-medium">Crédito Gerado ao Cliente B2B</td>
                  <td className="p-2.5">{formatCurrency(cenario1.creditoGeradoParaCliente)} ({formatPercent(cenario1.aliquotaCreditoCliente, 1)})</td>
                  <td className="p-2.5 text-blue-700 print:text-black">{formatCurrency(cenario2.creditoGeradoParaCliente)} ({formatPercent(cenario2.aliquotaCreditoCliente, 1)})</td>
                  <td className="p-2.5 text-blue-700 font-sans font-bold">
                    +{formatCurrency(vantagemCompetitivaClienteB2B)} (+{vantagemCompetitivaPercentual.toFixed(1)}%)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Section 3: Break Even */}
          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-blue-700 print:text-emerald-800 border-b border-slate-200 print:border-gray-300 pb-1">
              3. Ponto de Equilíbrio de Compras (Break-Even)
            </h2>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 print:bg-gray-100 space-y-1">
              <p className="text-xs text-slate-600 print:text-black">
                Para que o Sistema Híbrido se pague exclusivamente pela economia de impostos na empresa, o volume mensal de compras com direito a crédito de IBS/CBS precisa ser de no mínimo:
              </p>
              <div className="text-base font-bold font-mono text-blue-700 print:text-black">
                {formatCurrency(pontoEquilibrioComprasValor)} ({formatPercent(pontoEquilibrioComprasPercentual, 1)} da receita)
              </div>
            </div>
          </div>

          {/* Section 4: Verdict */}
          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-blue-700 print:text-emerald-800 border-b border-slate-200 print:border-gray-300 pb-1">
              4. Parecer e Veredito Estratégico
            </h2>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 print:bg-white print:border-black space-y-3">
              <h3 className="font-bold text-base text-slate-900 print:text-black">
                {tituloVeredito}
              </h3>
              <p className="text-xs text-slate-600 print:text-black leading-relaxed">
                {explicacaoVeredito}
              </p>
              <ul className="space-y-1 text-xs text-slate-600 print:text-black list-disc list-inside">
                {pontosChave.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Section 5: Gráficos de Composição */}
          <div className="space-y-2 print:break-inside-avoid">
            <h2 className="text-xs font-bold uppercase tracking-wider text-blue-700 print:text-emerald-800 border-b border-slate-200 print:border-gray-300 pb-1">
              5. Composição Tributária Visual
            </h2>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 print:bg-white print:border-black flex justify-center">
              <div className="w-full h-64 print:h-[300px]">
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
              </div>
            </div>
          </div>

          {/* Section 6: Parecer do Consultor IA */}
          <div className="space-y-2 print:break-before-page">
            <h2 className="text-xs font-bold uppercase tracking-wider text-blue-700 print:text-emerald-800 border-b border-slate-200 print:border-gray-300 pb-1">
              6. Parecer do Consultor Tributário IA
            </h2>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 print:bg-white print:border-black space-y-4">
              {aiMessages.filter(m => m.sender === 'assistant').length > 0 ? (
                <div className="space-y-4">
                  {aiMessages.map((msg, idx) => (
                    <div key={msg.id} className="space-y-1">
                      <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        {msg.sender === 'assistant' ? 'Consultor IA:' : 'Você perguntou:'}
                      </div>
                      <div className={`text-sm print:text-black text-slate-700 whitespace-pre-wrap ${msg.sender === 'user' ? 'font-semibold italic' : ''}`}>
                        {msg.text}
                      </div>
                      {idx < aiMessages.length - 1 && <div className="border-b border-slate-200 print:border-gray-200 my-4 pt-2"></div>}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500 print:text-gray-500 italic">
                  Nenhum parecer ou consulta personalizada gerada ainda. Abra o Consultor Tributário IA para gerar.
                </p>
              )}
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};
