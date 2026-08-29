import React from 'react';
import { HelpCircle, X, Calendar, BookOpen, Layers, ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white border border-slate-200 w-full max-w-3xl rounded-2xl shadow-xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:px-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center">
              <BookOpen className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Guia da Reforma Tributária para o Simples Nacional
              </h3>
              <p className="text-xs text-slate-500">
                Emenda Constitucional 132/2023, PLP 68/2024 e os Impactos em 2027
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6 text-xs sm:text-sm text-slate-600">
          {/* Section: O que muda para o Simples? */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Layers className="h-4 w-4 text-blue-600" />
              O Simples Nacional Continua Existindo?
            </h4>
            <p className="leading-relaxed text-slate-700">
              <strong>Sim!</strong> A Emenda Constitucional garantiu expressamente a manutenção do regime do Simples Nacional (Lei Complementar 123/2006). No entanto, foi criada uma <strong>regra de opção inovadora</strong>:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="font-bold text-slate-900 block text-xs">
                  Opção 1: Permanecer no DAS Integral
                </span>
                <p className="text-xs text-slate-600 mt-1">
                  A empresa recolhe a guia única do DAS normalmente. Porém, seus clientes PJ só tomam crédito da parcela de IBS/CBS contida na alíquota efetiva (~33% a 43% do DAS).
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-200">
                <span className="font-bold text-blue-900 block text-xs">
                  Opção 2: Sistema Híbrido (IBS/CBS por Fora)
                </span>
                <p className="text-xs text-slate-600 mt-1">
                  A empresa recolhe o DAS com valor reduzido (apenas IRPJ, CSLL e CPP) e apura o IBS/CBS no regime não-cumulativo regular (26,5% de débito menos créditos nas compras), gerando crédito integral para clientes.
                </p>
              </div>
            </div>
          </div>

          {/* Cronograma */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Calendar className="h-4 w-4 text-blue-600" />
              Cronograma de Transição
            </h4>
            <div className="space-y-2">
              <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="font-bold text-blue-700 font-mono text-xs">2026:</span>
                <span className="text-xs text-slate-700">
                  <strong>Ano de Teste:</strong> Alíquota teste de 0,9% de CBS e 0,1% de IBS (compensáveis com PIS/COFINS).
                </span>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50/60 border border-blue-200">
                <span className="font-bold text-blue-700 font-mono text-xs">2027:</span>
                <span className="text-xs text-slate-800">
                  <strong>Início Pleno da CBS:</strong> Extinção definitiva do PIS e COFINS. Entrada da CBS com alíquota plena (~8,8%) e faculdade de opção pelo sistema híbrido no Simples Nacional.
                </span>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="font-bold text-blue-700 font-mono text-xs">2029 a 2032:</span>
                <span className="text-xs text-slate-700">
                  <strong>Transição do IBS:</strong> Redução gradual do ICMS e ISS à taxa de 10% a 25% ao ano e aumento proporcional do IBS.
                </span>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="font-bold text-blue-700 font-mono text-xs">2033:</span>
                <span className="text-xs text-slate-700">
                  <strong>Vigência Integral:</strong> Extinção total de ICMS e ISS. O novo sistema do IBS/CBS atinge 100% da sua implementação.
                </span>
              </div>
            </div>
          </div>

          {/* Dica da Repartição */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-blue-900">
              💡 Repartição Média dos Tributos de Consumo no Simples Nacional:
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-white border border-slate-200 shadow-2xs">
                <span className="text-slate-500 block text-[10px]">Anexo I (Comércio):</span>
                <strong className="text-slate-900">~33,5% do DAS</strong>
              </div>
              <div className="p-2.5 rounded-lg bg-white border border-slate-200 shadow-2xs">
                <span className="text-slate-500 block text-[10px]">Anexo II (Indústria):</span>
                <strong className="text-slate-900">~38,5% do DAS</strong>
              </div>
              <div className="p-2.5 rounded-lg bg-white border border-slate-200 shadow-2xs">
                <span className="text-slate-500 block text-[10px]">Anexo III (Serviços):</span>
                <strong className="text-slate-900">~43,0% do DAS</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
