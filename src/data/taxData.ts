import { AnexoConfig, AnexoType, PresetProfile } from '../types';

export const PADRAO_ALIQUOTA_IBS_CBS = 26.5; // 26,5% estimativa oficial média

export const ANEXOS_CONFIG: Record<AnexoType, AnexoConfig> = {
  I: {
    id: 'I',
    nome: 'Anexo I - Comércio',
    descricao: 'Empresas comerciais (revenda de mercadorias no atacado ou varejo).',
    reparticaoConsumoPadrao: 33.5, // ~33,5% do DAS é ICMS + PIS + COFINS
    reparticaoResidualPadrao: 66.5, // IRPJ, CSLL, CPP
    tributosSubstituidos: ['ICMS', 'PIS', 'COFINS'],
    tributosMantidos: ['IRPJ', 'CSLL', 'CPP'],
    tabelas: [
      { faixa: 1, limiteInferior: 0, limiteSuperior: 180000, aliquotaNominal: 4.0, parcelaDeduzir: 0, aliquotaEfetivaMedia: 4.0 },
      { faixa: 2, limiteInferior: 180000.01, limiteSuperior: 360000, aliquotaNominal: 7.3, parcelaDeduzir: 5940, aliquotaEfetivaMedia: 5.65 },
      { faixa: 3, limiteInferior: 360000.01, limiteSuperior: 720000, aliquotaNominal: 9.5, parcelaDeduzir: 13860, aliquotaEfetivaMedia: 7.58 },
      { faixa: 4, limiteInferior: 720000.01, limiteSuperior: 1800000, aliquotaNominal: 10.7, parcelaDeduzir: 22500, aliquotaEfetivaMedia: 8.83 },
      { faixa: 5, limiteInferior: 1800000.01, limiteSuperior: 3600000, aliquotaNominal: 14.3, parcelaDeduzir: 87300, aliquotaEfetivaMedia: 11.07 },
      { faixa: 6, limiteInferior: 3600000.01, limiteSuperior: 4800000, aliquotaNominal: 19.0, parcelaDeduzir: 378000, aliquotaEfetivaMedia: 14.33 },
    ],
  },
  II: {
    id: 'II',
    nome: 'Anexo II - Indústria',
    descricao: 'Indústrias e fábricas que transformam matérias-primas em produtos acabados.',
    reparticaoConsumoPadrao: 38.5, // ~38,5% do DAS é IPI + ICMS + PIS + COFINS
    reparticaoResidualPadrao: 61.5, // IRPJ, CSLL, CPP
    tributosSubstituidos: ['IPI', 'ICMS', 'PIS', 'COFINS'],
    tributosMantidos: ['IRPJ', 'CSLL', 'CPP'],
    tabelas: [
      { faixa: 1, limiteInferior: 0, limiteSuperior: 180000, aliquotaNominal: 4.5, parcelaDeduzir: 0, aliquotaEfetivaMedia: 4.5 },
      { faixa: 2, limiteInferior: 180000.01, limiteSuperior: 360000, aliquotaNominal: 7.8, parcelaDeduzir: 5940, aliquotaEfetivaMedia: 6.15 },
      { faixa: 3, limiteInferior: 360000.01, limiteSuperior: 720000, aliquotaNominal: 10.0, parcelaDeduzir: 13860, aliquotaEfetivaMedia: 8.08 },
      { faixa: 4, limiteInferior: 720000.01, limiteSuperior: 1800000, aliquotaNominal: 11.2, parcelaDeduzir: 22500, aliquotaEfetivaMedia: 9.33 },
      { faixa: 5, limiteInferior: 1800000.01, limiteSuperior: 3600000, aliquotaNominal: 14.7, parcelaDeduzir: 85500, aliquotaEfetivaMedia: 11.53 },
      { faixa: 6, limiteInferior: 3600000.01, limiteSuperior: 4800000, aliquotaNominal: 30.0, parcelaDeduzir: 720000, aliquotaEfetivaMedia: 15.0 },
    ],
  },
  III: {
    id: 'III',
    nome: 'Anexo III - Serviços em Geral',
    descricao: 'Serviços em geral (manutenção, academias, agências, transportes municipais, etc.).',
    reparticaoConsumoPadrao: 43.0, // ~43% do DAS é ISS + PIS + COFINS
    reparticaoResidualPadrao: 57.0, // IRPJ, CSLL, CPP
    tributosSubstituidos: ['ISS', 'PIS', 'COFINS'],
    tributosMantidos: ['IRPJ', 'CSLL', 'CPP'],
    tabelas: [
      { faixa: 1, limiteInferior: 0, limiteSuperior: 180000, aliquotaNominal: 6.0, parcelaDeduzir: 0, aliquotaEfetivaMedia: 6.0 },
      { faixa: 2, limiteInferior: 180000.01, limiteSuperior: 360000, aliquotaNominal: 11.2, parcelaDeduzir: 9360, aliquotaEfetivaMedia: 8.6 },
      { faixa: 3, limiteInferior: 360000.01, limiteSuperior: 720000, aliquotaNominal: 13.5, parcelaDeduzir: 17640, aliquotaEfetivaMedia: 11.05 },
      { faixa: 4, limiteInferior: 720000.01, limiteSuperior: 1800000, aliquotaNominal: 16.0, parcelaDeduzir: 35640, aliquotaEfetivaMedia: 13.03 },
      { faixa: 5, limiteInferior: 1800000.01, limiteSuperior: 3600000, aliquotaNominal: 21.0, parcelaDeduzir: 125640, aliquotaEfetivaMedia: 16.31 },
      { faixa: 6, limiteInferior: 3600000.01, limiteSuperior: 4800000, aliquotaNominal: 33.0, parcelaDeduzir: 648000, aliquotaEfetivaMedia: 19.5 },
    ],
  },
  IV: {
    id: 'IV',
    nome: 'Anexo IV - Serviços com CPP fora',
    descricao: 'Construção civil, vigilância, limpeza e advocacia (INSS Patronal recolhido fora do DAS).',
    reparticaoConsumoPadrao: 41.0, // ~41% do DAS é ISS + PIS + COFINS
    reparticaoResidualPadrao: 59.0, // IRPJ, CSLL (CPP já é fora)
    tributosSubstituidos: ['ISS', 'PIS', 'COFINS'],
    tributosMantidos: ['IRPJ', 'CSLL'],
    tabelas: [
      { faixa: 1, limiteInferior: 0, limiteSuperior: 180000, aliquotaNominal: 4.5, parcelaDeduzir: 0, aliquotaEfetivaMedia: 4.5 },
      { faixa: 2, limiteInferior: 180000.01, limiteSuperior: 360000, aliquotaNominal: 9.0, parcelaDeduzir: 8100, aliquotaEfetivaMedia: 6.75 },
      { faixa: 3, limiteInferior: 360000.01, limiteSuperior: 720000, aliquotaNominal: 10.2, parcelaDeduzir: 12420, aliquotaEfetivaMedia: 8.48 },
      { faixa: 4, limiteInferior: 720000.01, limiteSuperior: 1800000, aliquotaNominal: 14.0, parcelaDeduzir: 39780, aliquotaEfetivaMedia: 10.69 },
      { faixa: 5, limiteInferior: 1800000.01, limiteSuperior: 3600000, aliquotaNominal: 22.0, parcelaDeduzir: 183780, aliquotaEfetivaMedia: 14.89 },
      { faixa: 6, limiteInferior: 3600000.01, limiteSuperior: 4800000, aliquotaNominal: 33.0, parcelaDeduzir: 828000, aliquotaEfetivaMedia: 15.75 },
    ],
  },
  V: {
    id: 'V',
    nome: 'Anexo V - Serviços Intelectuais / Fator R < 28%',
    descricao: 'Serviços intelectuais, desenvolvimento de software, consultorias e engenharia sem Fator R.',
    reparticaoConsumoPadrao: 42.5, // ~42,5% do DAS é ISS + PIS + COFINS
    reparticaoResidualPadrao: 57.5, // IRPJ, CSLL, CPP
    tributosSubstituidos: ['ISS', 'PIS', 'COFINS'],
    tributosMantidos: ['IRPJ', 'CSLL', 'CPP'],
    tabelas: [
      { faixa: 1, limiteInferior: 0, limiteSuperior: 180000, aliquotaNominal: 15.5, parcelaDeduzir: 0, aliquotaEfetivaMedia: 15.5 },
      { faixa: 2, limiteInferior: 180000.01, limiteSuperior: 360000, aliquotaNominal: 18.0, parcelaDeduzir: 4500, aliquotaEfetivaMedia: 16.75 },
      { faixa: 3, limiteInferior: 360000.01, limiteSuperior: 720000, aliquotaNominal: 19.5, parcelaDeduzir: 9900, aliquotaEfetivaMedia: 18.13 },
      { faixa: 4, limiteInferior: 720000.01, limiteSuperior: 1800000, aliquotaNominal: 20.5, parcelaDeduzir: 17100, aliquotaEfetivaMedia: 18.91 },
      { faixa: 5, limiteInferior: 1800000.01, limiteSuperior: 3600000, aliquotaNominal: 23.0, parcelaDeduzir: 62100, aliquotaEfetivaMedia: 20.43 },
      { faixa: 6, limiteInferior: 3600000.01, limiteSuperior: 4800000, aliquotaNominal: 30.5, parcelaDeduzir: 540000, aliquotaEfetivaMedia: 21.0 },
    ],
  },
};

export const PRESET_PROFILES: PresetProfile[] = [
  {
    id: 'comercio-b2c',
    nome: 'Comércio Varejista (B2C)',
    categoria: 'Comércio',
    icone: 'Store',
    descricao: 'Lojas de roupas, calçados, mercados, farmácias vendendo direto para pessoa física.',
    inputs: {
      faturamentoMensal: 80000,
      comprasInsumos: 48000, // 60% em compras de mercadorias
      anexo: 'I',
      modoAliquota: 'manual',
      aliquotaEfetivaManual: 7.5,
      tipoCliente: 'b2c',
      percentualB2B: 5,
      aliquotaIbsCbs: 26.5,
    },
  },
  {
    id: 'atacado-b2b',
    nome: 'Distribuidora / Atacado (B2B)',
    categoria: 'Comércio',
    icone: 'Truck',
    descricao: 'Distribuidora de embalagens, peças ou suprimentos vendendo para indústrias e PJ.',
    inputs: {
      faturamentoMensal: 150000,
      comprasInsumos: 105000, // 70% de compras
      anexo: 'I',
      modoAliquota: 'manual',
      aliquotaEfetivaManual: 9.5,
      tipoCliente: 'b2b',
      percentualB2B: 95,
      aliquotaIbsCbs: 26.5,
    },
  },
  {
    id: 'software-ti',
    nome: 'Empresa de Software / TI (B2B)',
    categoria: 'Serviços',
    icone: 'Laptop',
    descricao: 'Desenvolvimento e SaaS para empresas. Custo concentrado em folha e servidores cloud.',
    inputs: {
      faturamentoMensal: 100000,
      comprasInsumos: 12000, // 12% em cloud/infra com crédito
      anexo: 'III',
      modoAliquota: 'manual',
      aliquotaEfetivaManual: 11.0,
      tipoCliente: 'b2b',
      percentualB2B: 90,
      aliquotaIbsCbs: 26.5,
    },
  },
  {
    id: 'consultoria-pj',
    nome: 'Consultoria / Serviços B2B',
    categoria: 'Serviços',
    icone: 'Briefcase',
    descricao: 'Consultorias de gestão, marketing ou perícias com equipe própria e poucos insumos físicos.',
    inputs: {
      faturamentoMensal: 50000,
      comprasInsumos: 4000, // 8% em insumos
      anexo: 'III',
      modoAliquota: 'manual',
      aliquotaEfetivaManual: 8.6,
      tipoCliente: 'b2b',
      percentualB2B: 85,
      aliquotaIbsCbs: 26.5,
    },
  },
  {
    id: 'industria-b2b',
    nome: 'Indústria Metalmecânica / Alimentos',
    categoria: 'Indústria',
    icone: 'Factory',
    descricao: 'Manufatura com compra pesada de matéria-prima e venda para revendedores PJ.',
    inputs: {
      faturamentoMensal: 250000,
      comprasInsumos: 165000, // 66% em insumos
      anexo: 'II',
      modoAliquota: 'manual',
      aliquotaEfetivaManual: 10.5,
      tipoCliente: 'b2b',
      percentualB2B: 100,
      aliquotaIbsCbs: 26.5,
    },
  },
  {
    id: 'clinica-saude-b2c',
    nome: 'Clínica de Saúde / Estética (B2C)',
    categoria: 'Serviços',
    icone: 'HeartPulse',
    descricao: 'Atendimento médico, odontológico ou fisioterapia direto a pacientes (pessoas físicas).',
    inputs: {
      faturamentoMensal: 60000,
      comprasInsumos: 9000, // 15% em materiais
      anexo: 'III',
      modoAliquota: 'manual',
      aliquotaEfetivaManual: 8.6,
      tipoCliente: 'b2c',
      percentualB2B: 0,
      aliquotaIbsCbs: 26.5,
    },
  },
];
