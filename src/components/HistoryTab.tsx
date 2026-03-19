import type { Transaction } from "../types";

interface HistoryTabProps {
  transactions: Transaction[];
}

export function HistoryTab({ transactions }: HistoryTabProps) {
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
              {sorted.map((t) => (
                <tr key={t.id}>
                  <td className="txn-id">{t.id.slice(0, 16)}…</td>
                  <td>{t.recipient}</td>
                  <td className="txn-amount">₹{t.amount}</td>
                  <td className="txn-time">{new Date(t.timestamp).toLocaleTimeString()}</td>
                  <td>
                    <span className={`pill ${t.status}`}>{t.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
