import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { ReportData } from './api';
import { brl, formatDate } from './format';

const PERIOD_LABEL: Record<ReportData['period'], string> = { '3m': 'Últimos 3 meses', '6m': 'Últimos 6 meses', '12m': 'Últimos 12 meses' };

export function exportCsv(report: ReportData) {
  const lines: string[] = [];
  lines.push('SalesHub — Relatório de vendas');
  lines.push(`Período;${PERIOD_LABEL[report.period]}`);
  lines.push('');
  lines.push('Resumo');
  lines.push(`Receita ganha;${report.wonValue}`);
  lines.push(`Negócios ganhos;${report.wonCount}`);
  lines.push(`Negócios perdidos;${report.lostCount}`);
  lines.push(`Ticket médio;${report.avgTicket.toFixed(2)}`);
  lines.push(`Conversão;${report.conversion.toFixed(1)}%`);
  lines.push('');
  lines.push('Negócios ganhos');
  lines.push('Título;Empresa;Vendedor;Valor;Fechamento');
  for (const r of report.rows) {
    lines.push([r.title, r.company, r.seller, String(r.value), r.closeDate].map((c) => `"${c}"`).join(';'));
  }
  const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  download(blob, `saleshub-relatorio-${report.period}.csv`);
}

export function exportPdf(report: ReportData) {
  const doc = new jsPDF();
  doc.setFontSize(18);
  doc.text('SalesHub — Relatório de vendas', 14, 20);
  doc.setFontSize(11);
  doc.setTextColor(110);
  doc.text(PERIOD_LABEL[report.period], 14, 28);
  doc.setTextColor(20);

  autoTable(doc, {
    startY: 36,
    head: [['Indicador', 'Valor']],
    body: [
      ['Receita ganha', brl(report.wonValue)],
      ['Negócios ganhos', String(report.wonCount)],
      ['Negócios perdidos', String(report.lostCount)],
      ['Ticket médio', brl(report.avgTicket)],
      ['Taxa de conversão', `${report.conversion.toFixed(1)}%`],
    ],
    theme: 'striped',
    headStyles: { fillColor: [79, 70, 229] },
  });

  if (report.bySeller.length) {
    autoTable(doc, {
      head: [['Vendedor', 'Negócios', 'Receita']],
      body: report.bySeller.map((s) => [s.seller, String(s.deals), brl(s.won)]),
      theme: 'striped',
      headStyles: { fillColor: [79, 70, 229] },
    });
  }

  autoTable(doc, {
    head: [['Título', 'Empresa', 'Vendedor', 'Valor', 'Fechamento']],
    body: report.rows.map((r) => [r.title, r.company, r.seller, brl(r.value), formatDate(r.closeDate)]),
    theme: 'grid',
    headStyles: { fillColor: [79, 70, 229] },
    styles: { fontSize: 9 },
  });

  doc.save(`saleshub-relatorio-${report.period}.pdf`);
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
