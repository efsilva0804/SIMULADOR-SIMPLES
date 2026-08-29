import React, { useState } from 'react';
import {
  DollarSign,
  Percent,
  Layers,
  Users,
  ChevronDown,
  ChevronUp,
  Info,
  Sliders,
  ShoppingBag,
  Briefcase,
  Store,
  Factory,
  Building,
  GraduationCap,
} from 'lucide-react';
import { ANEXOS_CONFIG, PADRAO_ALIQUOTA_IBS_CBS } from '../data/taxData';
import { AnexoType, CustomerType, SimulationInputs } from '../types';
import { formatCurrency } from '../utils/taxCalculator';

interface InputPanelProps {
  inputs: SimulationInputs;
  onChange: (inputs: SimulationInputs) => void;
}

export const InputPanel: React.FC<InputPanelProps> = ({ inputs, onChange }) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const updateInput = <K extends keyof SimulationInputs>(
    key: K,
    value: SimulationInputs[K]
  ) => {
    onChange({
      ...inputs,
      [key]: value,
    });
  };

  const handleComprasPercentChange = (percent: number) => {
    const comprasCalculadas = (inputs.faturamentoMensal * percent) / 100;
    updateInput('comprasInsumos', Math.round(comprasCalculadas));
  };

  const comprasPercentAtual =
    inputs.faturamentoMensal > 0
      ? (inputs.comprasInsumos / inputs.faturamentoMensal) * 100
      : 0;

  const anexoConfig = ANEXOS_CONFIG[inputs.anexo];

  const getAnexoIcon = (type: AnexoType) => {
    switch (type) {
      case 'I':
        return <Store className="h-4 w-4" />;
      case 'II':
        return <Factory className="h-4 w-4" />;
      case 'III':
        return <Briefcase className="h-4 w-4" />;
      case 'IV':
        return <Building className="h-4 w-4" />;
      case 'V':
        return <GraduationCap className="h-4 w-4" />;
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-6">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3.5">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <Sliders className="h-5 w-5 text-blue-600" />
            Parâmetros da Empresa (2027)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Insira os dados operacionais para simular o impacto tributário do IBS/CBS
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
        {/* Faturamento Mensal Médio */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <DollarSign className="h-3.5 w-3.5 text-blue-600" />
              Faturamento Mensal Médio (R$)
            </label>
            <span className="text-xs text-blue-600 font-mono font-medium">
              {formatCurrency(inputs.faturamentoMensal)}
            </span>
          </div>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-semibold">
              R$
            </span>
            <input
              type="number"
              min={1000}
              max={10000000}
              step={1000}
              value={inputs.faturamentoMensal || ''}
              onChange={(e) =>
                updateInput('faturamentoMensal', Math.max(0, Number(e.target.value)))
              }
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-600 rounded-xl text-slate-900 font-mono text-sm focus:ring-1 focus:ring-blue-600 transition"
              placeholder="100.000"
            />
          </div>
          {/* Quick steppers */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {[30000, 50000, 100000, 200000, 300000].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => updateInput('faturamentoMensal', val)}
                className={`text-[11px] px-2 py-1 rounded-md border transition ${
                  inputs.faturamentoMensal === val
                    ? 'bg-blue-50 text-blue-700 border-blue-300 font-medium'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {formatCurrency(val)}
              </button>
            ))}
          </div>
        </div>

        {/* Compras / Insumos com Crédito */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <ShoppingBag className="h-3.5 w-3.5 text-teal-600" />
              Compras / Insumos Tributados (R$)
            </label>
            <span className="text-xs text-teal-600 font-mono font-medium">
              {comprasPercentAtual.toFixed(1)}% da receita
            </span>
          </div>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-semibold">
              R$
            </span>
            <input
              type="number"
              min={0}
              max={inputs.faturamentoMensal * 1.5}
              step={500}
              value={inputs.comprasInsumos}
              onChange={(e) =>
                updateInput('comprasInsumos', Math.max(0, Number(e.target.value)))
              }
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-teal-600 rounded-xl text-slate-900 font-mono text-sm focus:ring-1 focus:ring-teal-600 transition"
              placeholder="40.000"
            />
          </div>
          {/* Quick Slider for Purchase Proportion */}
          <div className="space-y-1 pt-1">
            <input
              type="range"
              min={0}
              max={95}
              step={1}
              value={Math.min(95, Math.round(comprasPercentAtual))}
              onChange={(e) => handleComprasPercentChange(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>0% (Serviços puros)</span>
              <span>30%</span>
              <span>50% (Comércio)</span>
              <span>75% (Atacado)</span>
              <span>90%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Anexo Selection */}
      <div className="space-y-2 pt-1">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
          <Layers className="h-3.5 w-3.5 text-blue-600" />
          Anexo do Simples Nacional
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {(['I', 'II', 'III', 'IV', 'V'] as AnexoType[]).map((type) => {
            const conf = ANEXOS_CONFIG[type];
            const isSelected = inputs.anexo === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => updateInput('anexo', type)}
                className={`p-3 rounded-xl border text-left transition flex flex-col justify-between gap-1.5 ${
                  isSelected
                    ? 'bg-blue-50 border-blue-500 text-blue-900 ring-1 ring-blue-500 shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className={`font-bold text-xs flex items-center gap-1.5 ${isSelected ? 'text-blue-900' : 'text-slate-800'}`}>
                    {getAnexoIcon(type)}
                    Anexo {type}
                  </span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-semibold ${
                      isSelected
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    ~{conf.reparticaoConsumoPadrao}% IBS
                  </span>
                </div>
                <span className={`text-[11px] line-clamp-1 ${isSelected ? 'text-blue-700' : 'text-slate-500'}`}>
                  {conf.nome.split(' - ')[1]}
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-slate-500 flex items-center gap-1 pt-0.5">
          <Info className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span>
            {anexoConfig.descricao} No DAS deste anexo, aproximadamente{' '}
            <strong className="text-blue-700 font-semibold">
              {anexoConfig.reparticaoConsumoPadrao}%
            </strong>{' '}
            corresponde a {anexoConfig.tributosSubstituidos.join(' + ')}.
          </span>
        </p>
      </div>

      {/* Alíquota Efetiva do Simples */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 pt-1">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <Percent className="h-3.5 w-3.5 text-amber-600" />
              Alíquota Efetiva Atual do Simples
            </label>
            <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
              <button
                type="button"
                onClick={() => updateInput('modoAliquota', 'manual')}
                className={`text-[10px] px-2 py-0.5 rounded font-medium transition ${
                  inputs.modoAliquota === 'manual'
                    ? 'bg-white text-amber-800 shadow-xs border border-amber-300 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Informar %
              </button>
              <button
                type="button"
                onClick={() => updateInput('modoAliquota', 'rbt12')}
                className={`text-[10px] px-2 py-0.5 rounded font-medium transition ${
                  inputs.modoAliquota === 'rbt12'
                    ? 'bg-white text-amber-800 shadow-xs border border-amber-300 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Calcular por RBT12
              </button>
            </div>
          </div>

          {inputs.modoAliquota === 'manual' ? (
            <div className="space-y-1.5">
              <div className="relative">
                <input
                  type="number"
                  min={1}
                  max={35}
                  step={0.1}
                  value={inputs.aliquotaEfetivaManual}
                  onChange={(e) =>
                    updateInput('aliquotaEfetivaManual', Number(e.target.value))
                  }
                  className="w-full pl-4 pr-8 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl text-slate-900 font-mono text-sm focus:ring-1 focus:ring-amber-500 transition"
                  placeholder="8.5"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-semibold">
                  %
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[4.0, 6.0, 8.5, 10.5, 13.0, 16.0].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => updateInput('aliquotaEfetivaManual', rate)}
                    className={`text-[11px] px-2 py-0.5 rounded border transition font-mono ${
                      inputs.aliquotaEfetivaManual === rate
                        ? 'bg-amber-50 text-amber-800 border-amber-300 font-semibold'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {rate.toFixed(1)}%
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-semibold">
                  RBT12: R$
                </span>
                <input
                  type="number"
                  min={10000}
                  max={4800000}
                  step={10000}
                  value={inputs.faturamento12Meses}
                  onChange={(e) =>
                    updateInput('faturamento12Meses', Number(e.target.value))
                  }
                  className="w-full pl-24 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl text-slate-900 font-mono text-sm focus:ring-1 focus:ring-amber-500 transition"
                  placeholder="1.200.000"
                />
              </div>
              <p className="text-[11px] text-amber-800 font-mono">
                Receita Bruta Acumulada em 12 Meses (RBT12)
              </p>
            </div>
          )}
        </div>

        {/* Tipo de Cliente Majoritário */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-blue-600" />
            Perfil dos Clientes (Destino das Vendas)
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              {
                id: 'b2c' as CustomerType,
                label: '100% B2C',
                sub: 'Consumidor Final',
                desc: 'Pessoa física (sem crédito fiscal)',
              },
              {
                id: 'b2b' as CustomerType,
                label: '100% B2B',
                sub: 'Empresas / PJ',
                desc: 'Lucro Real/Presumido (toma crédito)',
              },
              {
                id: 'mixed' as CustomerType,
                label: 'Misto',
                sub: 'B2B + B2C',
                desc: 'Parcela de empresas e pessoas',
              },
            ].map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  updateInput('tipoCliente', option.id);
                  if (option.id === 'b2c') updateInput('percentualB2B', 0);
                  if (option.id === 'b2b') updateInput('percentualB2B', 100);
                  if (option.id === 'mixed' && inputs.percentualB2B === 0)
                    updateInput('percentualB2B', 50);
                }}
                className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between ${
                  inputs.tipoCliente === option.id
                    ? 'bg-blue-50 border-blue-500 text-blue-900 ring-1 ring-blue-500 shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div>
                  <span className={`font-bold text-xs block ${inputs.tipoCliente === option.id ? 'text-blue-900' : 'text-slate-800'}`}>
                    {option.label}
                  </span>
                  <span className={`text-[11px] font-medium ${inputs.tipoCliente === option.id ? 'text-blue-700' : 'text-slate-600'}`}>
                    {option.sub}
                  </span>
                </div>
                <span className="text-[10px] text-slate-500 mt-1 line-clamp-1">
                  {option.desc}
                </span>
              </button>
            ))}
          </div>

          {/* Slider if mixed */}
          {inputs.tipoCliente === 'mixed' && (
            <div className="space-y-1 pt-1 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 font-medium">
                  Vendas para Consumidor Final (B2C):{' '}
                  <strong className="text-slate-800">
                    {100 - inputs.percentualB2B}%
                  </strong>
                </span>
                <span className="text-blue-700 font-medium">
                  Vendas B2B:{' '}
                  <strong className="text-blue-800">
                    {inputs.percentualB2B}%
                  </strong>
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={99}
                value={inputs.percentualB2B}
                onChange={(e) =>
                  updateInput('percentualB2B', Number(e.target.value))
                }
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>
          )}
        </div>
      </div>

      {/* Advanced Options Accordion */}
      <div className="border-t border-slate-200 pt-3">
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center justify-between w-full text-xs font-semibold text-slate-600 hover:text-slate-900 transition py-1"
        >
          <span className="flex items-center gap-1.5">
            <Sliders className="h-3.5 w-3.5 text-slate-500" />
            Parâmetros Avançados da Reforma (Alíquota Padrão IBS/CBS e Repartição)
          </span>
          {showAdvanced ? (
            <ChevronUp className="h-4 w-4 text-slate-600" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-600" />
          )}
        </button>

        {showAdvanced && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3 pt-3 border-t border-slate-200 bg-slate-50 p-4 rounded-xl">
            {/* Alíquota Padrão IBS/CBS */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 flex items-center justify-between">
                <span>Alíquota Padrão IBS/CBS (2027)</span>
                <span className="font-mono text-blue-700 text-xs font-semibold">
                  {inputs.aliquotaIbsCbs}%
                </span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  min={15}
                  max={35}
                  step={0.1}
                  value={inputs.aliquotaIbsCbs}
                  onChange={(e) =>
                    updateInput('aliquotaIbsCbs', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <p className="text-[10px] text-slate-500">
                Estimativa oficial média do Governo Federal (26,5%). Você pode
                testar cenários de 25% a 28%.
              </p>
            </div>

            {/* Repartição Customizada do DAS */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 flex items-center justify-between">
                <span>% IBS/CBS Embutido no DAS (Consumo)</span>
                <span className="font-mono text-teal-700 text-xs font-semibold">
                  {inputs.reparticaoConsumoCustom ||
                    anexoConfig.reparticaoConsumoPadrao}
                  %
                </span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  min={10}
                  max={60}
                  step={0.5}
                  value={
                    inputs.reparticaoConsumoCustom !== undefined
                      ? inputs.reparticaoConsumoCustom
                      : anexoConfig.reparticaoConsumoPadrao
                  }
                  onChange={(e) =>
                    updateInput(
                      'reparticaoConsumoCustom',
                      Number(e.target.value)
                    )
                  }
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono text-xs focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                />
              </div>
              <p className="text-[10px] text-slate-500">
                Padrão Anexo {inputs.anexo}:{' '}
                {anexoConfig.reparticaoConsumoPadrao}%. Os outros{' '}
                {(
                  100 -
                  (inputs.reparticaoConsumoCustom ||
                    anexoConfig.reparticaoConsumoPadrao)
                ).toFixed(1)}
                % permanecem no DAS residual (IRPJ/CSLL/CPP).
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
