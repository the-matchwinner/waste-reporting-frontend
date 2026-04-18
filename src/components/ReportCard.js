import { claimReport, resolveReport } from "../api";

export default function ReportCard({ report, refresh }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const claim = async () => {
    await claimReport(report.id, token);
    refresh();
  };

  const resolve = async () => {
    const afterImageUrl = prompt("Enter AFTER image URL (Leave blank to cancel)");
    if (!afterImageUrl) return;
    await resolveReport(report.id, { afterImageUrl }, token);
    refresh();
  };

  // Status color pill mapping
  const statusColor = {
    PENDING: { bg: 'rgba(245, 158, 11, 0.2)', text: '#fbbf24' },
    IN_PROGRESS: { bg: 'rgba(59, 130, 246, 0.2)', text: '#60a5fa' },
    RESOLVED: { bg: 'rgba(16, 185, 129, 0.2)', text: '#34d399' }
  };

  const st = statusColor[report.status] || statusColor.PENDING;

  return (
    <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px', transition: '0.3s' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h3 style={{ margin: '0 0 8px 0', fontSize: '1.25rem' }}>{report.title}</h3>
          <p style={{ color: 'var(--text-muted)', margin: '0 0 16px 0', fontSize: '0.9rem' }}>📍 {report.address || "Location automatically logged"}</p>
        </div>
        <span style={{ background: st.bg, color: st.text, padding: '4px 12px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 600 }}>
          {report.status.replace("_", " ")}
        </span>
      </div>

      <p style={{ margin: '0 0 20px 0', lineHeight: 1.5 }}>{report.description}</p>
      
      <div style={{ display: 'flex', gap: '16px', overflowX: 'auto', paddingBottom: '8px' }}>
        <div style={{ flex: '0 0 auto' }}>
          <p style={{ margin: '0 0 8px 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>BEFORE</p>
          <img src={report.beforeImageUrl} style={{ width: '200px', height: '140px', objectFit: 'cover', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }} alt="before"/>
        </div>
        
        {report.afterImageUrl && (
          <div style={{ flex: '0 0 auto' }}>
            <p style={{ margin: '0 0 8px 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>AFTER</p>
            <img src={report.afterImageUrl} style={{ width: '200px', height: '140px', objectFit: 'cover', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }} alt="after"/>
          </div>
        )}
      </div>

      {role === "VOLUNTEER" && (
        <div style={{ marginTop: '20px', display: 'flex', gap: '12px' }}>
          {report.status === "PENDING" && (
            <button className="btn-premium" onClick={claim} style={{ width: 'auto' }}>
              Claim Report
            </button>
          )}

          {report.status === "IN_PROGRESS" && report.volunteer?.id === parseInt(localStorage.getItem("userId")) && (
             <button className="btn-premium" onClick={resolve} style={{ width: 'auto', background: 'linear-gradient(135deg, var(--accent) 0%, #059669 100%)', boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)' }}>
               Mark as Resolved
             </button>
          )}
        </div>
      )}
    </div>
  );
}