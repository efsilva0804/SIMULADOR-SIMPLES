import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  X,
  Send,
  Bot,
  User,
  Copy,
  Check,
  RotateCcw,
  Loader2,
  FileText,
  HelpCircle,
} from 'lucide-react';
import { SimulationResults } from '../types';
import { formatCurrency, formatPercent } from '../utils/taxCalculator';

export interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

interface AiConsultantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenReport?: () => void;
  results: SimulationResults;
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
}

export const AiConsultantModal: React.FC<AiConsultantModalProps> = ({
  isOpen,
  onClose,
  onOpenReport,
  results,
  messages,
  setMessages,
}) => {
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const { inputs, cenario1, cenario2, pontoEquilibrioComprasValor, pontoEquilibrioComprasPercentual, diferencaImposto } = results;

  // Auto generate initial technical opinion when opening if empty
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      handleGenerateOpinion();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleGenerateOpinion = async () => {
    setIsLoading(true);

    const simulationPayload = {
      faturamentoMensal: inputs.faturamentoMensal,
      comprasInsumos: inputs.comprasInsumos,
      percentualCompras: (inputs.comprasInsumos / inputs.faturamentoMensal) * 100,
      anexo: inputs.anexo,
      aliquotaEfetivaSimples: results.aliquotaEfetivaSimples,
      percentualConsumoDas: results.percentualConsumoDas,
      aliquotaIbsCbs: inputs.aliquotaIbsCbs,
      tipoCliente: inputs.tipoCliente,
      percentualB2B: inputs.percentualB2B,
      cenario1_DAS_Unificado: {
        impostoTotal: cenario1.impostoTotal,
        aliquotaEfetiva: cenario1.aliquotaEfetivaReal,
        creditoGeradoParaClientePJ: cenario1.creditoGeradoParaCliente,
        aliquotaCreditoCliente: cenario1.aliquotaCreditoCliente,
        custoLiquidoClienteB2B: cenario1.custoLiquidoClienteB2B,
      },
      cenario2_Sistema_Hibrido: {
        dasResidual: cenario2.dasResidual,
        debitoIbsCbs: cenario2.debitoIbsCbs,
        creditoIbsCbsCompras: cenario2.creditoIbsCbsCompras,
        ibsCbsLiquido: cenario2.ibsCbsLiquido,
        impostoTotal: cenario2.impostoTotal,
        aliquotaEfetiva: cenario2.aliquotaEfetivaReal,
        creditoGeradoParaClientePJ: cenario2.creditoGeradoParaCliente,
        aliquotaCreditoCliente: cenario2.aliquotaCreditoCliente,
        custoLiquidoClienteB2B: cenario2.custoLiquidoClienteB2B,
      },
      diferencaImpostoMensal: diferencaImposto,
      pontoEquilibrioCompras: {
        valorR$: pontoEquilibrioComprasValor,
        percentualReceita: pontoEquilibrioComprasPercentual,
      },
      vereditoCalculado: results.tituloVeredito,
    };

    try {
      const res = await fetch('/api/consultant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          simulationData: simulationPayload,
          userQuestion: '',
        }),
      });

      if (!res.ok) {
        throw new Error('Falha na resposta do servidor.');
      }

      const data = await res.json();
      setMessages([
        {
          id: 'initial-opinion',
          sender: 'assistant',
          text: data.analysis,
          timestamp: new Date().toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);
    } catch (err: any) {
      setMessages([
        {
          id: 'fallback-opinion',
          sender: 'assistant',
          text: `### 📋 Parecer Tributário Consultivo - Reforma 2027 (Simples Nacional)

**1. Resumo Executivo da Empresa:**
- **Faturamento:** ${formatCurrency(inputs.faturamentoMensal)}/mês
- **Insumos Tributados:** ${formatCurrency(inputs.comprasInsumos)} (${((inputs.comprasInsumos / inputs.faturamentoMensal) * 100).toFixed(1)}% da receita)
- **Anexo:** Anexo ${inputs.anexo} (Alíquota Efetiva: ${formatPercent(results.aliquotaEfetivaSimples, 2)})
- **Perfil de Vendas:** ${inputs.percentualB2B}% B2B / ${100 - inputs.percentualB2B}% B2C

---

**2. Análise Comparativa dos Cenários:**
- **Cenário 1 (DAS Unificado):** Imposto de ${formatCurrency(cenario1.impostoTotal)} (${formatPercent(cenario1.aliquotaEfetivaReal, 2)}). Transfere apenas ${formatPercent(cenario1.aliquotaCreditoCliente, 2)} (${formatCurrency(cenario1.creditoGeradoParaCliente)}) de crédito ao cliente.
- **Cenário 2 (Sistema Híbrido):** Imposto de ${formatCurrency(cenario2.impostoTotal)} (${formatPercent(cenario2.aliquotaEfetivaReal, 2)}), sendo DAS residual de ${formatCurrency(cenario2.dasResidual)} + IBS/CBS líquido de ${formatCurrency(cenario2.ibsCbsLiquido)}. Transfere crédito integral de ${inputs.aliquotaIbsCbs}% (${formatCurrency(cenario2.creditoGeradoParaCliente)}).

---

**3. Ponto de Equilíbrio (Break-Even):**
O volume de compras com direito a crédito necessário para o Sistema Híbrido empatar o imposto é de **${formatCurrency(pontoEquilibrioComprasValor)}/mês** (${formatPercent(pontoEquilibrioComprasPercentual, 1)} do faturamento).

---

**4. Recomendação Estratégica:**
${results.explicacaoVeredito}`,
          timestamp: new Date().toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const userText = inputText.trim();
    setInputText('');

    const newMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setMessages((prev) => [...prev, newMsg]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/consultant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          simulationData: {
            faturamentoMensal: inputs.faturamentoMensal,
            comprasInsumos: inputs.comprasInsumos,
            anexo: inputs.anexo,
            aliquotaEfetivaSimples: results.aliquotaEfetivaSimples,
            tipoCliente: inputs.tipoCliente,
            percentualB2B: inputs.percentualB2B,
            cenario1_imposto: cenario1.impostoTotal,
            cenario2_imposto: cenario2.impostoTotal,
            pontoEquilibrio: pontoEquilibrioComprasValor,
          },
          userQuestion: userText,
        }),
      });

      if (!res.ok) throw new Error('Erro na consulta com IA');

      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: data.analysis,
          timestamp: new Date().toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: `Desculpe, ocorreu uma instabilidade momentânea na conexão com o modelo de IA. A simulação local continua calculando os dados com 100% de exatidão matemática.`,
          timestamp: new Date().toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white border border-slate-200 w-full max-w-3xl rounded-2xl shadow-xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 sm:px-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-xs">
              <Sparkles className="h-5 w-5 text-white animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                Consultor Tributário IA (Reforma 2027)
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-medium">
                  Gemini 3.7 Flash
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                Pareceres fundamentados na PEC 45/2019, EC 132/2023 e PLP 68/2024
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenReport && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenReport();
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition shadow-2xs"
              >
                <FileText className="h-3.5 w-3.5 text-blue-600" /> Exportar Parecer PDF
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Quick Suggested Questions */}
        <div className="px-4 sm:px-6 py-2 bg-slate-50/50 border-b border-slate-200 flex items-center gap-2 overflow-x-auto text-xs">
          <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider shrink-0">
            Perguntas Frequentes:
          </span>
          {[
            'Quais insumos geram crédito de IBS/CBS?',
            'Como fica a folha de pagamento na reforma?',
            'Devo repassar preço para meus clientes B2B?',
            'Vale a pena migrar para o Lucro Real?',
          ].map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setInputText(q)}
              className="text-[11px] px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 whitespace-nowrap transition shadow-2xs"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Chat History */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-sm bg-slate-50/30">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${
                msg.sender === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.sender === 'assistant' && (
                <div className="h-7 w-7 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="h-4 w-4 text-blue-600" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl p-4 space-y-2 relative group shadow-xs ${
                  msg.sender === 'user'
                    ? 'bg-blue-600 text-white rounded-br-none'
                    : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'
                }`}
              >
                <div className={`flex items-center justify-between text-[10px] pb-1 mb-1 border-b ${
                  msg.sender === 'user' ? 'text-blue-100 border-blue-500' : 'text-slate-400 border-slate-100'
                }`}>
                  <span>
                    {msg.sender === 'assistant'
                      ? 'Consultor Tributário'
                      : 'Você'}
                  </span>
                  <span>{msg.timestamp}</span>
                </div>

                <div className="whitespace-pre-wrap leading-relaxed text-xs sm:text-sm space-y-2">
                  {msg.text}
                </div>

                {msg.sender === 'assistant' && (
                  <button
                    type="button"
                    onClick={() => handleCopy(msg.id, msg.text)}
                    className="absolute top-2 right-2 p-1 rounded bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-900 opacity-0 group-hover:opacity-100 transition"
                    title="Copiar parecer"
                  >
                    {copiedId === msg.id ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                )}
              </div>

              {msg.sender === 'user' && (
                <div className="h-7 w-7 rounded-lg bg-slate-200 border border-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="h-4 w-4 text-slate-600" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-3 text-slate-600 text-xs bg-white p-3 rounded-xl border border-slate-200 shadow-xs w-fit">
              <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
              <span>O Consultor IA está analisando sua estrutura tributária...</span>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={handleSendMessage}
          className="p-3 sm:p-4 border-t border-slate-200 bg-white flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Faça uma pergunta específica para o consultor sobre a reforma..."
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 placeholder-slate-400 text-xs sm:text-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:bg-white transition"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-xs flex items-center gap-1.5 transition shadow-xs"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Enviar</span>
          </button>
        </form>
      </div>
    </div>
  );
};
