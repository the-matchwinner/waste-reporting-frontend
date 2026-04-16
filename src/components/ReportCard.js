import { claimReport, resolveReport } from "../api";

export default function ReportCard({ report, refresh }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const claim = async () => {
    await claimReport(report.id, token);
    refresh();
  };

  const resolve = async () => {
    const afterImageUrl = prompt("Enter AFTER image URL");
    await resolveReport(report.id, { afterImageUrl }, token);
    refresh();
  };

  return (
    <div style={{border:"1px solid black", margin:"10px"}}>
      <h3>{report.title}</h3>
      <p>{report.description}</p>

      <img src={report.beforeImageUrl} width="150" alt="before"/>

      {report.afterImageUrl && (
        <img src={report.afterImageUrl} width="150" alt="after"/>
      )}

      <p>Status: {report.status}</p>

      {role === "VOLUNTEER" && report.status === "PENDING" && (
        <button onClick={claim}>Claim</button>
      )}

      {role === "VOLUNTEER" && report.status === "IN_PROGRESS" && (
        <button onClick={resolve}>Resolve</button>
      )}
    </div>
  );
}