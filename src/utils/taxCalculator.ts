import { ANEXOS_CONFIG, PADRAO_ALIQUOTA_IBS_CBS } from '../data/taxData';
import {
  Scenario1Results,
  Scenario2Results,
  SimulationInputs,
  SimulationResults,
} from '../types';

export function calculateEffectiveRateFromRBT12(
  anexo: 'I' | 'II' | 'III' | 'IV' | 'V',
  rbt12: number
): number {
  const config = ANEXOS_CONFIG[anexo];
  if (!config || rbt12 <= 0) return 4.0;

  const bracket =
    config.tabelas.find(
      (b) => rbt12 >= b.limiteInferior && rbt12 <= b.limiteSuperior
    ) || config.tabelas[config.tabelas.length - 1];

  const rate =
    ((rbt12 * bracket.aliquotaNominal) / 100 - bracket.parcelaDeduzir) /
    rbt12 *
    100;
  return Math.max(bracket.aliquotaNominal * 0.5, Math.min(rate, 35));
}

export function runSimulation(inputs: SimulationInputs): SimulationResults {
  const {
    faturamentoMensal,
    comprasInsumos,
    anexo,
    modoAliquota,
    aliquotaEfetivaManual,
    faturamento12Meses,
    tipoCliente,
    percentualB2B,
    aliquotaIbsCbs = PADRAO_ALIQUOTA_IBS_CBS,
    reparticaoConsumoCustom,
  } = inputs;

  const config = ANEXOS_CONFIG[anexo] || ANEXOS_CONFIG.I;

  // 1. Alíquota efetiva do Simples
  const aliquotaEfetivaSimples =
    modoAliquota === 'rbt12'
      ? calculateEffectiveRateFromRBT12(anexo, faturamento12Meses)
      : Math.max(0.1, aliquotaEfetivaManual || 6.0);

  // 2. Percentual do DAS referente a tributos de consumo (IBS/CBS)
  const percentualConsumoDas =
    reparticaoConsumoCustom !== undefined && reparticaoConsumoCustom > 0
      ? reparticaoConsumoCustom
      : config.reparticaoConsumoPadrao;

  // ----------------------------------------------------
  // CENÁRIO 1: Simples Nacional Unificado
  // ----------------------------------------------------
  const impostoCenario1 = faturamentoMensal * (aliquotaEfetivaSimples / 100);
  const parcelaIbsCbsEmbutida = impostoCenario1 * (percentualConsumoDas / 100);
  const creditoCenario1Cliente = parcelaIbsCbsEmbutida;
  const aliquotaCreditoCenario1 =
    aliquotaEfetivaSimples * (percentualConsumoDas / 100);
  const custoLiquidoCenario1B2B = faturamentoMensal - creditoCenario1Cliente;
  const margemCenario1 = faturamentoMensal - impostoCenario1 - comprasInsumos;

  const cenario1: Scenario1Results = {
    nome: 'Recolhimento Unificado (DAS Tradicional)',
    impostoTotal: impostoCenario1,
    aliquotaEfetivaReal: aliquotaEfetivaSimples,
    parcelaIbsCbsEmbutida,
    creditoGeradoParaCliente: creditoCenario1Cliente,
    aliquotaCreditoCliente: aliquotaCreditoCenario1,
    custoLiquidoClienteB2B: custoLiquidoCenario1B2B,
    margemLiquidaAposImpostos: margemCenario1,
  };

  // ----------------------------------------------------
  // CENÁRIO 2: Sistema Híbrido (IBS/CBS por Fora)
  // ----------------------------------------------------
  const percentualResidualDas = Math.max(0, 100 - percentualConsumoDas);
  const dasResidual =
    faturamentoMensal *
    (aliquotaEfetivaSimples / 100) *
    (percentualResidualDas / 100);

  const debitoIbsCbs = faturamentoMensal * (aliquotaIbsCbs / 100);
  const creditoIbsCbsCompras = comprasInsumos * (aliquotaIbsCbs / 100);
  const ibsCbsLiquido = Math.max(0, debitoIbsCbs - creditoIbsCbsCompras);
  const impostoCenario2 = dasResidual + ibsCbsLiquido;
  const aliquotaEfetivaCenario2 =
    faturamentoMensal > 0 ? (impostoCenario2 / faturamentoMensal) * 100 : 0;

  const creditoCenario2Cliente = faturamentoMensal * (aliquotaIbsCbs / 100);
  const aliquotaCreditoCenario2 = aliquotaIbsCbs;
  const custoLiquidoCenario2B2B = faturamentoMensal - creditoCenario2Cliente;
  const margemCenario2 = faturamentoMensal - impostoCenario2 - comprasInsumos;

  const cenario2: Scenario2Results = {
    nome: 'Sistema Híbrido (IBS/CBS Não-Cumulativo)',
    dasResidual,
    debitoIbsCbs,
    creditoIbsCbsCompras,
    ibsCbsLiquido,
    impostoTotal: impostoCenario2,
    aliquotaEfetivaReal: aliquotaEfetivaCenario2,
    creditoGeradoParaCliente: creditoCenario2Cliente,
    aliquotaCreditoCliente: aliquotaCreditoCenario2,
    custoLiquidoClienteB2B: custoLiquidoCenario2B2B,
    margemLiquidaAposImpostos: margemCenario2,
  };

  // ----------------------------------------------------
  // Comparações & Break-Even
  // ----------------------------------------------------
  const diferencaImposto = impostoCenario2 - impostoCenario1;
  const diferencaImpostoPercentual =
    impostoCenario1 > 0 ? (diferencaImposto / impostoCenario1) * 100 : 0;

  let melhorCenarioFinanceiro: 'cenario1' | 'cenario2' | 'empate' = 'empate';
  if (Math.abs(diferencaImposto) < 1) {
    melhorCenarioFinanceiro = 'empate';
  } else if (diferencaImposto < 0) {
    melhorCenarioFinanceiro = 'cenario2'; // Híbrido paga menos
  } else {
    melhorCenarioFinanceiro = 'cenario1'; // Unificado paga menos
  }

  // Ponto de Equilíbrio
  // Imposto_1 = Imposto_2
  // DAS = DAS_residual + (Fat * t - Compras_eq * t)
  // Fat * (Alq_Efet * Consumo) = (Fat - Compras_eq) * t
  // Compras_eq = Fat * [1 - (Alq_Efet * Consumo / t)]
  const fatorConsumo =
    (aliquotaEfetivaSimples / 100) * (percentualConsumoDas / 100);
  const proporcaoEquilibrio = Math.max(
    0,
    1 - fatorConsumo / (aliquotaIbsCbs / 100)
  );
  const pontoEquilibrioComprasValor = faturamentoMensal * proporcaoEquilibrio;
  const pontoEquilibrioComprasPercentual = proporcaoEquilibrio * 100;

  const comprasAtuaisPercentual =
    faturamentoMensal > 0 ? (comprasInsumos / faturamentoMensal) * 100 : 0;
  const distanciaPontoEquilibrio =
    comprasInsumos - pontoEquilibrioComprasValor;

  const vantagemCompetitivaClienteB2B =
    creditoCenario2Cliente - creditoCenario1Cliente;
  const vantagemCompetitivaPercentual =
    aliquotaCreditoCenario2 - aliquotaCreditoCenario1;

  // ----------------------------------------------------
  // Veredito & Diagnóstico Estratégico
  // ----------------------------------------------------
  const isMajorB2B =
    tipoCliente === 'b2b' || (tipoCliente === 'mixed' && percentualB2B >= 50);
  const isMajorB2C =
    tipoCliente === 'b2c' || (tipoCliente === 'mixed' && percentualB2B < 30);

  let vereditoGeral: SimulationResults['vereditoGeral'] = 'unificado';
  let tituloVeredito = '';
  let explicacaoVeredito = '';
  const pontosChave: string[] = [];

  if (melhorCenarioFinanceiro === 'cenario2') {
    // Híbrido é mais barato financeiramente
    vereditoGeral = 'hibrido';
    tituloVeredito = 'Sistema Híbrido Altamente Recomendado';
    explicacaoVeredito = `Com um volume de compras/insumos de ${comprasAtuaisPercentual.toFixed(1)}% do faturamento (acima do ponto de equilíbrio de ${pontoEquilibrioComprasPercentual.toFixed(1)}%), o Sistema Híbrido reduz sua carga tributária total em R$ ${Math.abs(diferencaImposto).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/mês e ainda maximiza o crédito gerado para seus clientes.`;
    pontosChave.push(
      `Economia de caixa direta de R$ ${Math.abs(diferencaImposto).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/mês (${Math.abs(diferencaImpostoPercentual).toFixed(1)}% menor que o DAS Unificado).`,
      `Gera crédito integral de ${aliquotaIbsCbs.toFixed(1)}% para clientes PJ (contra apenas ${aliquotaCreditoCenario1.toFixed(1)}% no DAS).`,
      `Alta atratividade comercial para clientes corporativos (Lucro Real/Presumido).`
    );
  } else if (isMajorB2B && Math.abs(diferencaImpostoPercentual) <= 25) {
    // Híbrido custa um pouco mais, mas empresa vende muito B2B (risco de perder clientes)
    vereditoGeral = 'hibrido_recomendado_b2b';
    tituloVeredito = 'Migração Estratégica para o Híbrido por Fator B2B';
    explicacaoVeredito = `Embora o Sistema Híbrido gere um custo tributário direto adicional de R$ ${diferencaImposto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/mês, seu perfil de vendas é predominantemente B2B (${percentualB2B}%). No Simples Unificado, seus clientes PJ perdem ${vantagemCompetitivaPercentual.toFixed(1)}% em créditos fiscais, tornando seu produto/serviço muito menos competitivo.`;
    pontosChave.push(
      `Risco Comercial Crítico no Unificado: Seus clientes PJ pagarão um custo líquido ${vantagemCompetitivaPercentual.toFixed(1)}% maior se você não gerar crédito cheio.`,
      `Custo adicional no Híbrido (R$ ${diferencaImposto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/mês) é facilmente absorvido pela manutenção de clientes e volume de vendas.`,
      `Ponto de equilíbrio está em R$ ${pontoEquilibrioComprasValor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} em insumos (${pontoEquilibrioComprasPercentual.toFixed(1)}% do faturamento).`
    );
  } else if (isMajorB2C) {
    // Vende para consumidor final
    vereditoGeral = 'unificado';
    tituloVeredito = 'Permanecer no Simples Nacional Unificado (DAS)';
    explicacaoVeredito = `Como seu público é prioritariamente Consumidor Final (B2C), seus clientes não aproveitam créditos de IBS/CBS. Permanecer no Recolhimento Unificado garante uma economia direta de R$ ${diferencaImposto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/mês (${diferencaImpostoPercentual.toFixed(1)}% menos imposto que o Híbrido).`;
    pontosChave.push(
      `Economia de imposto direta no caixa: Carga tributária de ${aliquotaEfetivaSimples.toFixed(1)}% vs ${aliquotaEfetivaCenario2.toFixed(1)}% no Híbrido.`,
      `Consumidor final não toma crédito fiscal, tornando o crédito cheio irrelevante para a venda.`,
      `Menor complexidade operacional e escrituração fiscal simplificada.`
    );
  } else {
    // Cenário misto ou de serviços pesados com folha
    vereditoGeral = 'revisar_estrategia';
    tituloVeredito = 'Simples Unificado Mais Vantajoso (com Atenção Comercial)';
    explicacaoVeredito = `O Simples Unificado economiza R$ ${diferencaImposto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/mês no seu fluxo de caixa devido ao baixo volume de insumos tributados com crédito (${comprasAtuaisPercentual.toFixed(1)}% do faturamento). Avalie se seus clientes corporativos exigirão repasse de preço ou crédito cheio.`;
    pontosChave.push(
      `Manter no Unificado preserva margem líquida de ${((margemCenario1 / faturamentoMensal) * 100).toFixed(1)}% (contra ${((margemCenario2 / faturamentoMensal) * 100).toFixed(1)}% no Híbrido).`,
      `Para o Híbrido valer a pena apenas pelo imposto, suas compras com direito a crédito precisariam subir para R$ ${pontoEquilibrioComprasValor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/mês.`,
      `Se houver pressão de clientes B2B, considere repactuar preços ou simular segregação de faturamento.`
    );
  }

  return {
    inputs,
    aliquotaEfetivaSimples,
    percentualConsumoDas,
    cenario1,
    cenario2,
    diferencaImposto,
    diferencaImpostoPercentual,
    melhorCenarioFinanceiro,
    pontoEquilibrioComprasValor,
    pontoEquilibrioComprasPercentual,
    comprasAtuaisPercentual,
    distanciaPontoEquilibrio,
    vantagemCompetitivaClienteB2B,
    vantagemCompetitivaPercentual,
    vereditoGeral,
    tituloVeredito,
    explicacaoVeredito,
    pontosChave,
  };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(value: number, decimals: number = 1): string {
  return `${value.toFixed(decimals).replace('.', ',')}%`;
}
