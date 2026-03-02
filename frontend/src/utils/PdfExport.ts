/**
 * Export a report as PDF using browser-native print.
 * Opens a styled HTML document in a new window and triggers print.
 */

interface PastIssue {
  issue: string;
  rectification: string;
  date: string;
}

interface ReportData {
  id: string;
  title: string;
  asset: string;
  type: string;
  priority: string;
  status: string;
  date: string;
  lastInspection: string;
  assignee: string;
  currentIssue: string;
  previousReport: PastIssue[];
  simulationResult?: { score: number; findings: string[] };
}

export function exportReportPdf(report: ReportData) {
  const prioColors: Record<string, string> = { Critical: '#dc2626', High: '#ea580c', Medium: '#ca8a04', Low: '#16a34a' };
  const statusColors: Record<string, string> = { Completed: '#16a34a', 'In Progress': '#7c3aed', Scheduled: '#2563eb', Overdue: '#dc2626' };

  const prevHtml = report.previousReport.map((p, i) => `
    <div class="prev-report">
      <h4>Inspection — ${p.date}</h4>
      <div class="issue-block">
        <div class="block-label issue-label">⚠ Issue Found</div>
        <p>${p.issue}</p>
      </div>
      <div class="rect-block">
        <div class="block-label rect-label">✓ Rectification Done</div>
        <p>${p.rectification}</p>
      </div>
    </div>
  `).join('');

  const simHtml = report.simulationResult ? `
    <div class="section">
      <h3>Simulation Result</h3>
      <div class="sim-score">
        <span class="score">${report.simulationResult.score}/100</span>
        <span class="sim-status ${report.simulationResult.score >= 60 ? 'pass' : 'fail'}">
          ${report.simulationResult.score >= 60 ? 'PASS' : 'NEEDS ATTENTION'}
        </span>
      </div>
      <ul>${report.simulationResult.findings.map(f => `<li>${f}</li>`).join('')}</ul>
    </div>
  ` : '';

  const html = `<!DOCTYPE html>
<html>
<head>
  <title>${report.id} — ${report.title}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', system-ui, sans-serif; color: #1a1a1a; padding: 40px; line-height: 1.6; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 3px solid #7c3aed; }
    .brand { font-size: 22px; font-weight: 800; color: #7c3aed; }
    .brand-sub { font-size: 11px; color: #888; margin-top: 2px; }
    .report-id { font-family: monospace; font-size: 13px; color: #666; text-align: right; }
    .report-date { font-size: 12px; color: #999; }
    h2 { font-size: 20px; margin-bottom: 6px; }
    .meta { display: flex; gap: 20px; margin-bottom: 20px; font-size: 13px; color: #555; flex-wrap: wrap; }
    .badge { display: inline-block; padding: 3px 10px; border-radius: 4px; font-size: 11px; font-weight: 700; color: #fff; }
    .section { margin-bottom: 24px; }
    h3 { font-size: 15px; font-weight: 700; margin-bottom: 10px; padding-bottom: 6px; border-bottom: 1px solid #e5e7eb; }
    .current-issue { padding: 14px 18px; background: #fef2f2; border-left: 4px solid ${prioColors[report.priority] || '#666'}; border-radius: 4px; font-size: 14px; line-height: 1.7; }
    .prev-report { margin-bottom: 16px; padding: 14px; background: #f9fafb; border-radius: 6px; border: 1px solid #e5e7eb; }
    .prev-report h4 { font-size: 13px; font-weight: 700; margin-bottom: 10px; color: #374151; }
    .issue-block, .rect-block { padding: 10px 14px; border-radius: 4px; margin-bottom: 8px; font-size: 13px; }
    .issue-block { background: #fef2f2; border-left: 3px solid #dc2626; }
    .rect-block { background: #f0fdf4; border-left: 3px solid #16a34a; }
    .block-label { font-size: 11px; font-weight: 700; margin-bottom: 4px; }
    .issue-label { color: #dc2626; }
    .rect-label { color: #16a34a; }
    .sim-score { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; }
    .score { font-size: 24px; font-weight: 800; font-family: monospace; }
    .sim-status { padding: 3px 10px; border-radius: 4px; font-size: 11px; font-weight: 700; }
    .pass { background: #dcfce7; color: #166534; }
    .fail { background: #fef3c7; color: #92400e; }
    ul { padding-left: 20px; font-size: 13px; }
    li { margin-bottom: 4px; }
    .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e5e7eb; font-size: 11px; color: #999; display: flex; justify-content: space-between; }
    @media print {
      body { padding: 20px; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">🏛️ UArch</div>
      <div class="brand-sub">Infrastructure Risk Intelligence Platform</div>
    </div>
    <div>
      <div class="report-id">${report.id}</div>
      <div class="report-date">Generated: ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
    </div>
  </div>

  <h2>${report.title}</h2>
  <div class="meta">
    <span>📍 ${report.asset}</span>
    <span>📅 Filed: ${report.date}</span>
    <span>👤 ${report.assignee}</span>
    <span><span class="badge" style="background:${prioColors[report.priority] || '#666'}">${report.priority}</span></span>
    <span><span class="badge" style="background:${statusColors[report.status] || '#666'}">${report.status}</span></span>
    <span>🔍 Last Inspection: ${report.lastInspection}</span>
  </div>

  <div class="section">
    <h3>Current Issue</h3>
    <div class="current-issue">${report.currentIssue}</div>
  </div>

  <div class="section">
    <h3>Previous Inspection History (${report.previousReport.length} records)</h3>
    ${prevHtml}
  </div>

  ${simHtml}

  <div class="footer">
    <span>UArch — Confidential Report</span>
    <span>Page 1 of 1</span>
  </div>

  <script>window.onload = function() { window.print(); }</script>
</body>
</html>`;

  const w = window.open('', '_blank');
  if (w) {
    w.document.write(html);
    w.document.close();
  }
}
