import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { SimulationResults } from '../types';
import { formatCurrency, formatPercent } from './taxCalculator';
import { Message as AiMessage } from '../components/AiConsultantModal';

export const generateTaxReportPDF = (
  results: SimulationResults,
  aiMessages: AiMessage[] = []
): jsPDF => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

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

  const primaryColor = [37, 99, 235]; // #2563eb Blue
  const darkColor = [15, 23, 42]; // #0f172a Slate 900
  const grayColor = [100, 116, 139]; // #64748b Slate 500
  const lightBg = [248, 250, 252]; // #f8fafc
  const successColor = [16, 185, 129]; // #10b981
  const warningColor = [217, 119, 6]; // #d97706

  let currentY = 15;

  // 1. Header Top Bar
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(14, currentY, 182, 22, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('DOSSIÊ EXECUTIVO DE PLANEJAMENTO TRIBUTÁRIO', 20, currentY + 9);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Impactos da Reforma Tributária (IBS / CBS) no Simples Nacional • Vigência 2027', 20, currentY + 16);

  currentY += 28;

  // Metadata Line
  doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
  doc.setFontSize(8);
  const dateStr = new Date().toLocaleDateString('pt-BR');
  doc.text(`Data de Emissão: ${dateStr}  |  Base Legal: EC 132/2023, PLP 68/2024 e LC 123/2006`, 14, currentY);

  currentY += 6;

  // Section 1: Premissas do Negócio
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
  doc.text('1. PREMISSAS E PERFIL EMPRESARIAL', 14, currentY);
  currentY += 4;

  const premissasBody = [
    [
      'Faturamento Mensal:',
      formatCurrency(inputs.faturamentoMensal),
      'Compras c/ Crédito:',
      `${formatCurrency(inputs.comprasInsumos)} (${((inputs.comprasInsumos / inputs.faturamentoMensal) * 100).toFixed(1)}%)`,
    ],
    [
      'Enquadramento:',
      `Anexo ${inputs.anexo} (Simples)`,
      'Alíquota Efetiva Simples:',
      formatPercent(results.aliquotaEfetivaSimples, 2),
    ],
    [
      'Perfil de Vendas:',
      `${inputs.percentualB2B}% B2B / ${100 - inputs.percentualB2B}% B2C`,
      'Alíquota Referência IBS/CBS:',
      `${inputs.aliquotaIbsCbs}%`,
    ],
  ];

  autoTable(doc, {
    startY: currentY,
    theme: 'grid',
    head: [],
    body: premissasBody,
    styles: {
      fontSize: 8.5,
      cellPadding: 2.5,
      textColor: darkColor as [number, number, number],
      lineColor: [226, 232, 240],
    },
    columnStyles: {
      0: { fontStyle: 'bold', fillColor: lightBg as [number, number, number], cellWidth: 45 },
      1: { cellWidth: 46 },
      2: { fontStyle: 'bold', fillColor: lightBg as [number, number, number], cellWidth: 45 },
      3: { cellWidth: 46 },
    },
    margin: { left: 14, right: 14 },
  });

  // @ts-ignore
  currentY = doc.lastAutoTable.finalY + 8;

  // Section 2: Quadro Comparativo de Carga Tributária
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
  doc.text('2. QUADRO COMPARATIVO DE TRIBUTAÇÃO MENSAL', 14, currentY);
  currentY += 4;

  const diferencaTexto =
    diferencaImposto < 0
      ? `Economia de ${formatCurrency(Math.abs(diferencaImposto))}/mês no Híbrido`
      : `Economia de ${formatCurrency(diferencaImposto)}/mês no DAS`;

  const comparativoBody = [
    [
      'DAS Residual / Original',
      formatCurrency(cenario1.impostoTotal),
      formatCurrency(cenario2.dasResidual),
      `DAS cai de ${formatCurrency(cenario1.impostoTotal)} para ${formatCurrency(cenario2.dasResidual)}`,
    ],
    [
      'IBS / CBS Líquido (26,5% - Créditos)',
      'R$ 0,00 (Incluso no DAS)',
      formatCurrency(cenario2.ibsCbsLiquido),
      `Débito: ${formatCurrency(cenario2.debitoIbsCbs)} | Crédito: ${formatCurrency(cenario2.creditoIbsCbsCompras)}`,
    ],
    [
      'IMPOSTO TOTAL RECOLHIDO',
      `${formatCurrency(cenario1.impostoTotal)} (${formatPercent(cenario1.aliquotaEfetivaReal, 2)})`,
      `${formatCurrency(cenario2.impostoTotal)} (${formatPercent(cenario2.aliquotaEfetivaReal, 2)})`,
      diferencaTexto,
    ],
    [
      'Crédito Gerado para Cliente PJ (B2B)',
      `${formatCurrency(cenario1.creditoGeradoParaCliente)} (${formatPercent(cenario1.aliquotaCreditoCliente, 1)})`,
      `${formatCurrency(cenario2.creditoGeradoParaCliente)} (${formatPercent(cenario2.aliquotaCreditoCliente, 1)})`,
      `+${formatCurrency(vantagemCompetitivaClienteB2B)} (+${vantagemCompetitivaPercentual.toFixed(1)}% vantagem cliente)`,
    ],
  ];

  autoTable(doc, {
    startY: currentY,
    theme: 'grid',
    head: [['Métrica Tributária', 'Cenário 1: DAS Unificado', 'Cenário 2: Sistema Híbrido', 'Impacto & Análise']],
    body: comparativoBody,
    headStyles: {
      fillColor: primaryColor as [number, number, number],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
      cellPadding: 3,
    },
    styles: {
      fontSize: 8,
      cellPadding: 3,
      textColor: darkColor as [number, number, number],
      lineColor: [226, 232, 240],
    },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 50 },
      1: { cellWidth: 44 },
      2: { cellWidth: 44 },
      3: { cellWidth: 44 },
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.row.index === 2) {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fillColor = [241, 245, 249];
      }
    },
    margin: { left: 14, right: 14 },
  });

  // @ts-ignore
  currentY = doc.lastAutoTable.finalY + 8;

  // Section 3: Ponto de Equilíbrio & Sensibilidade
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
  doc.text('3. PONTO DE EQUILÍBRIO (BREAK-EVEN DE COMPRAS)', 14, currentY);
  currentY += 4;

  const breakEvenText = `Para que o Sistema Híbrido se pague unicamente pela redução de impostos, a empresa precisa realizar no mínimo ${formatCurrency(
    pontoEquilibrioComprasValor
  )} em compras mensais com direito a crédito de IBS/CBS (${formatPercent(
    pontoEquilibrioComprasPercentual,
    1
  )} do faturamento).\nStatus Atual: ${
    inputs.comprasInsumos >= pontoEquilibrioComprasValor
      ? 'A empresa está ACIMA do ponto de equilíbrio, tornando o Sistema Híbrido financeiramente mais econômico em impostos.'
      : 'A empresa está ABAIXO do ponto de equilíbrio. O DAS Unificado recolhe menos imposto direto, cabendo avaliar o ganho comercial B2B.'
  }`;

  autoTable(doc, {
    startY: currentY,
    theme: 'plain',
    body: [[breakEvenText]],
    styles: {
      fontSize: 8.5,
      cellPadding: 3.5,
      textColor: darkColor as [number, number, number],
      fillColor: lightBg as [number, number, number],
      lineColor: [203, 213, 225],
      lineWidth: 0.2,
    },
    margin: { left: 14, right: 14 },
  });

  // @ts-ignore
  currentY = doc.lastAutoTable.finalY + 8;

  // Section 4: Veredito e Recomendações
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
  doc.text('4. VEREDITO ESTRATÉGICO', 14, currentY);
  currentY += 4;

  const pontosFormatted = pontosChave.map((p) => `• ${p}`).join('\n');
  const vereditoContent = `RECOMENDAÇÃO: ${tituloVeredito.toUpperCase()}\n\n${explicacaoVeredito}\n\nDiretrizes Estratégicas:\n${pontosFormatted}`;

  autoTable(doc, {
    startY: currentY,
    theme: 'plain',
    body: [[vereditoContent]],
    styles: {
      fontSize: 8.5,
      cellPadding: 4,
      textColor: darkColor as [number, number, number],
      fillColor: [240, 249, 255],
      lineColor: [186, 230, 253],
      lineWidth: 0.3,
    },
    margin: { left: 14, right: 14 },
  });

  // @ts-ignore
  currentY = doc.lastAutoTable.finalY + 8;

  // Section 5: Parecer do Consultor Tributário IA (if messages exist)
  if (aiMessages && aiMessages.length > 0) {
    // Add page if needed
    if (currentY > 230) {
      doc.addPage();
      currentY = 20;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
    doc.text('5. PARECER TRIBUTÁRIO IA (CONSULTOR ESPECIALISTA)', 14, currentY);
    currentY += 4;

    const chatRows: string[][] = [];
    aiMessages.forEach((msg) => {
      const prefix = msg.sender === 'user' ? 'PERGUNTA DO CONTRIBUINTE:' : 'PARECER DA IA (GEMINI):';
      chatRows.push([`${prefix}\n${msg.text}`]);
    });

    autoTable(doc, {
      startY: currentY,
      theme: 'grid',
      body: chatRows,
      styles: {
        fontSize: 8,
        cellPadding: 3,
        textColor: darkColor as [number, number, number],
        lineColor: [226, 232, 240],
      },
      didParseCell: (data) => {
        if (data.row.index % 2 === 0) {
          data.cell.styles.fillColor = [248, 250, 252];
          data.cell.styles.fontStyle = 'bold';
        }
      },
      margin: { left: 14, right: 14 },
    });

    // @ts-ignore
    currentY = doc.lastAutoTable.finalY + 8;
  }

  // Footer on all pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(7.5);
    doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
    doc.line(14, 285, 196, 285);
    doc.text(
      'Simulador Tributário 2027 • Análise técnica para apoio à tomada de decisão contábil e societária',
      14,
      289
    );
    doc.text(`Página ${i} de ${totalPages}`, 180, 289, { align: 'right' });
  }

  return doc;
};
