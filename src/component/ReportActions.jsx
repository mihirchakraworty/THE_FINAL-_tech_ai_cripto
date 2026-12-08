import { useState } from "react";
import { Download, FileText, Loader2 } from "lucide-react";
import { forensicsService } from "../services/forensicsService";

function downloadFile(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const csvCell = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;

export default function ReportActions({ report = {} }) {
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  function exportCsv() {
    const rows = [
      ["Report ID", report.reportId],
      ["Generated At", report.generatedAt],
      ["Subject", report.subject],
      ["Risk Score", report.riskScore],
      ["Risk Level", report.riskLevel],
      ["Explanation", report.explanation],
      [],
      ["Indicator", "Severity", "Description", "Timestamp", "Impact"],
      ...(report.indicators || []).map((i) => [
        i.title,
        i.severity,
        i.description,
        i.timestamp,
        i.impact,
      ]),
      [],
      ["Exchange", "Reference", "Amount", "Network", "Confidence", "Status"],
      ...(report.exchangeEvidence || []).map((e) => [
        e.exchange,
        e.reference,
        e.amount,
        e.network,
        `${e.confidence}%`,
        e.status,
      ]),
    ];
    downloadFile(
      rows.map((row) => row.map(csvCell).join(",")).join("\r\n"),
      `${report.reportId || "risk-report"}.csv`,
      "text/csv;charset=utf-8;"
    );
  }

  async function exportPdf() {
    setDownloadingPdf(true);
    try {
      await forensicsService.downloadPdfReport(
        {
          subject: report.subject,
          network: "Ethereum",
          balance: report.transactionValue,
          riskScore: report.riskScore,
          riskLevel: report.riskLevel,
          dataSource: "SIMULATED_DEMO",
          reasons: (report.indicators || []).map((i) => ({
            rule: i.title,
            points: parseInt(String(i.impact).replace(/[^\d]/g, ""), 10) || 10,
            severity: i.severity,
            detail: i.description,
          })),
          connectedExchanges: (report.exchangeEvidence || []).map((e) => ({
            exchange: e.exchange,
            exchangeLabel: `${e.network} (${e.status})`,
            address: e.reference,
          })),
        },
        `${report.reportId || "CryptoTrace-Risk-Report"}.pdf`
      );
    } catch {
      window.print();
    } finally {
      setDownloadingPdf(false);
    }
  }

  return (
    <div className="report-actions">
      <button className="secondary-action" type="button" onClick={exportCsv}>
        <Download size={16} /> Export CSV
      </button>
      <button
        className="primary-action"
        type="button"
        onClick={exportPdf}
        disabled={downloadingPdf}
      >
        {downloadingPdf ? <Loader2 size={16} className="ct-spin" /> : <FileText size={16} />}
        Download PDF
      </button>
    </div>
  );
}
