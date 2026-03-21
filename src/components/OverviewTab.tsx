import type { User, Transaction } from "../types";

interface OverviewTabProps {
  user: User;
  pending: Transaction[];
  riskScore: number | null;
  riskLevel: string;
  riskColor: string;
  txnLimit: number;
  isOnline: boolean;
  syncing: boolean;
  onSync: () => void;
  lastSynced: Date | null;
  onNavigate: (t: "overview" | "send" | "history" | "ai") => void;
  onAddMoney: (amount: number) => void;
}

export function OverviewTab({
  user,
  pending,
  riskScore,
  riskLevel,
  riskColor,
  txnLimit,
  isOnline,
  syncing,
  onSync,
  lastSynced,
  onNavigate,
  onAddMoney,
}: OverviewTabProps) {
  return (
    <>
      <div className="section-title">Overview</div>
      <div className="balance-grid">
        <div className="stat-card primary">
          <div className="stat-label">Available Balance</div>
          <div className="stat-value gold">₹{user.balance.toLocaleString()}</div>
          <div className="stat-sub">Verified balance</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Offline Limit</div>
          <div className="stat-value teal">₹{txnLimit}</div>
          <div className="stat-sub">AI-adjusted limit</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">AI Risk Score</div>
          <div className="stat-value" style={{ color: riskColor }}>
            {riskScore !== null ? (riskScore / 9).toFixed(1) + "%" : "—"}
          </div>
          <div className="stat-sub">Risk: {riskLevel}</div>
          {riskScore !== null && (
            <div className="risk-bar-wrap">
              <div className="risk-bar-track" style={{ marginTop: 10 }}>
                <div
                  className="risk-bar-fill"
                  style={{ width: `${riskScore / 9}%`, background: riskColor }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sync card */}
      <div className="sync-card">
        <div className="sync-info">
          <h3>Transaction Sync</h3>
          <p>
            {pending.length} pending • {isOnline ? "Connected to server" : "Offline mode active"} •{" "}
            {lastSynced ? `Last sync: ${lastSynced.toLocaleTimeString()}` : "Never synced"}
          </p>
        </div>
        <div className="sync-actions">
          <button
            className="btn btn-teal btn-sm"
            onClick={onSync}
            disabled={syncing || !isOnline}
          >
            {syncing ? (
              <>
                <span className="spin">◌</span> Syncing…
              </>
            ) : (
              "⟳ Sync Now"
            )}
          </button>
          <button
            className="btn btn-ghost btn-sm"
            style={{ border: "1px dashed var(--border)" }}
            onClick={() => onAddMoney(1000)}
          >
            + Add ₹1k (Sim)
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => onNavigate("send")}>
            + Send
          </button>
        </div>
      </div>

      {pending.length > 0 && (
        <>
          <div className="section-title">
            Pending <span className="pill pending">{pending.length}</span>
          </div>
          <div className="form-card" style={{ padding: 0, overflow: "hidden" }}>
            <table className="txn-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Recipient</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {pending.slice(0, 5).map((t) => (
                  <tr key={t.id}>
                    <td className="txn-id">{t.id.slice(0, 16)}…</td>
                    <td>{t.recipient}</td>
                    <td className="txn-amount">₹{t.amount}</td>
                    <td>
                      <span className="pill pending">pending</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
