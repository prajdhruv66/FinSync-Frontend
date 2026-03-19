import type { Transaction } from "../types";

interface AITabProps {
  riskScore: number | null;
  riskLevel: string;
  riskColor: string;
  txnLimit: number;
  transactions: Transaction[];
}

export function AITab({
  riskScore,
  riskLevel,
  riskColor,
  txnLimit,
  transactions,
}: AITabProps) {
  const total = transactions.length;
  const success = transactions.filter((t) => t.status === "success").length;
  const failed = transactions.filter((t) => t.status === "failed").length;
  const successRate = total > 0 ? ((success / total) * 100).toFixed(1) : "0.0";

  return (
    <>
      <div className="section-title">⬡ AI Insights</div>
      <div className="balance-grid">
        <div className="stat-card">
          <div className="stat-label">Risk Score</div>
          <div className="stat-value" style={{ color: riskColor }}>
            {riskScore !== null ? (riskScore * 100).toFixed(1) + "%" : "Sync to calculate"}
          </div>
          <div className="stat-sub">
            Risk level: <strong style={{ color: riskColor }}>{riskLevel}</strong>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Success Rate</div>
          <div className="stat-value" style={{ color: "var(--success)" }}>
            {successRate}%
          </div>
          <div className="stat-sub">
            {success} success / {failed} failed
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Dynamic Limit</div>
          <div className="stat-value teal">₹{txnLimit}</div>
          <div className="stat-sub">Updated via server response</div>
        </div>
      </div>

      <div className="ai-insight">
        {riskScore === null ? (
          <p>Complete your first sync to generate AI-driven risk analysis and security insights.</p>
        ) : (
          <p>
            Your current risk score of <strong>{(riskScore * 100).toFixed(1)}%</strong> indicates a{" "}
            <strong>{riskLevel.toLowerCase()}</strong> risk profile. Based on your behavior, your offline
            transaction limit has been set to <strong>₹{txnLimit}</strong>. Maintain successful syncs to
            improve your score and limit.
          </p>
        )}
      </div>
    </>
  );
}
