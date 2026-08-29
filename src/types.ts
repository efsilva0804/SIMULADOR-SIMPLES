export type AnexoType = 'I' | 'II' | 'III' | 'IV' | 'V';

export type CustomerType = 'b2b' | 'b2c' | 'mixed';

export interface SimplesBracket {
  faixa: number;
  limiteInferior: number;
  limiteSuperior: number;
  aliquotaNominal: number;
  parcelaDeduzir: number;
  aliquotaEfetivaMedia: number;
}

export interface AnexoConfig {
  id: AnexoType;
  nome: string;
  descricao: string;
  reparticaoConsumoPadrao: number; // % do DAS que é IBS/CBS (PIS, COFINS, ICMS, ISS, IPI)
  reparticaoResidualPadrao: number; // % do DAS que é IRPJ, CSLL, CPP
  tributosSubstituidos: string[];
  tributosMantidos: string[];
  tabelas: SimplesBracket[];
}

export interface SimulationInputs {
  faturamentoMensal: number;
  comprasInsumos: number;
  anexo: AnexoType;
  modoAliquota: 'manual' | 'rbt12';
  aliquotaEfetivaManual: number; // ex: 8.5%
  faturamento12Meses: number; // RBT12
  tipoCliente: CustomerType;
  percentualB2B: number; // 0 to 100%
  aliquotaIbsCbs: number; // Padrão 26.5%
  reparticaoConsumoCustom?: number; // Permite ajuste fino da % de consumo
  folhaPagamentoMensal?: number; // Para cálculo e contexto de insumos vs folha
}

export interface Scenario1Results {
  nome: string;
  impostoTotal: number;
  aliquotaEfetivaReal: number;
  parcelaIbsCbsEmbutida: number; // R$
  creditoGeradoParaCliente: number; // R$
  aliquotaCreditoCliente: number; // % sobre faturamento
  custoLiquidoClienteB2B: number; // Para cada R$ 100 ou total
  margemLiquidaAposImpostos: number; // Faturamento - Imposto - Compras
}

export interface Scenario2Results {
  nome: string;
  dasResidual: number;
  debitoIbsCbs: number;
  creditoIbsCbsCompras: number;
  ibsCbsLiquido: number;
  impostoTotal: number;
  aliquotaEfetivaReal: number;
  creditoGeradoParaCliente: number; // R$ (26.5% cheio)
  aliquotaCreditoCliente: number; // 26.5%
  custoLiquidoClienteB2B: number;
  margemLiquidaAposImpostos: number;
}

export interface SimulationResults {
  inputs: SimulationInputs;
  aliquotaEfetivaSimples: number;
  percentualConsumoDas: number;
  cenario1: Scenario1Results;
  cenario2: Scenario2Results;
  diferencaImposto: number; // Cenário 2 - Cenário 1 (se positivo, Híbrido paga mais)
  diferencaImpostoPercentual: number;
  melhorCenarioFinanceiro: 'cenario1' | 'cenario2' | 'empate';
  pontoEquilibrioComprasValor: number; // R$ de compras para empatar o imposto
  pontoEquilibrioComprasPercentual: number; // % do faturamento
  comprasAtuaisPercentual: number;
  distanciaPontoEquilibrio: number; // Compras Atuais - Ponto de Equilíbrio
  vantagemCompetitivaClienteB2B: number; // Diferença de crédito em R$ gerado ao cliente
  vantagemCompetitivaPercentual: number; // % de crédito a mais que cliente B2B recupera
  vereditoGeral: 'unificado' | 'hibrido' | 'hibrido_recomendado_b2b' | 'revisar_estrategia';
  tituloVeredito: string;
  explicacaoVeredito: string;
  pontosChave: string[];
}

export interface PresetProfile {
  id: string;
  nome: string;
  categoria: string;
  icone: string;
  descricao: string;
  inputs: Partial<SimulationInputs>;
}

export interface AiConsultationMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
