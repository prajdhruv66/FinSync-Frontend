import type { Transaction } from "../types";

interface HistoryTabProps {
  transactions: Transaction[];
  user: { userId: string } | null;
}

export function HistoryTab({ transactions, user }: HistoryTabProps) {
  const sorted = [...transactions].sort((a, b) => b.timestamp - a.timestamp);
  return (
    <>
      <div className="section-title">
        Transaction History <span className="pill pending">{transactions.length}</span>
      </div>
      {sorted.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">◎</div>No transactions yet
        </div>
      ) : (
        <div className="form-card" style={{ padding: 0, overflow: "hidden" }}>
          <table className="txn-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Recipient</th>
                <th>Amount</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((t) => {
                const isReceived = t.recipient === "You" || t.recipient === user?.userId;
                return (
                  <tr key={t.id}>
                    <td className="txn-id">{t.id.slice(0, 10)}…</td>
                    <td>
                      <span className={`pill ${isReceived ? "success" : "info"}`} style={{ marginRight: 8, padding: '2px 6px' }}>
                        {isReceived ? "Recv" : "Sent"}
                      </span>
                      {t.recipient}
                    </td>
                    <td className="txn-amount" style={{ color: isReceived ? "#10b981" : "inherit" }}>
                      {isReceived ? "+" : "-"}₹{t.amount}
                    </td>
                    <td className="txn-time">{new Date(t.timestamp).toLocaleTimeString()}</td>
                    <td>
                      <span className={`pill ${t.status}`} title={t.reason}>{t.status}</span>
                      {t.reason && t.status === "failed" && (
                        <div style={{ fontSize: '10px', color: '#ff4444', marginTop: '4px' }}>
                          {t.reason}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
