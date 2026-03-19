import { useState } from "react";

interface SendTabProps {
  onSubmit: (a: number, r: string, n: string, p: string) => void;
  txnLimit: number;
}

export function SendTab({ onSubmit, txnLimit }: SendTabProps) {
  const [amount, setAmount] = useState("");
  const [recipient, setRecipient] = useState("");
  const [note, setNote] = useState("");
  const [pin, setPin] = useState("");
  const [done, setDone] = useState(false);

  const submit = () => {
    if (!amount || !recipient || !pin) return;
    const a = parseFloat(amount);
    if (isNaN(a) || a <= 0) return;
    if (a > txnLimit) {
      alert(`Amount exceeds AI limit of ₹${txnLimit}`);
      return;
    }
    onSubmit(a, recipient, note, pin);
    setAmount("");
    setRecipient("");
    setNote("");
    setPin("");
    setDone(true);
    setTimeout(() => setDone(false), 3000);
  };

  return (
    <>
      <div className="section-title">Send Money</div>
      {done && (
        <div
          style={{
            background: "rgba(34,197,94,0.1)",
            border: "1px solid rgba(34,197,94,0.3)",
            borderRadius: 12,
            padding: "14px 18px",
            marginBottom: 20,
            color: "var(--success)",
            fontSize: 14,
            fontFamily: "'JetBrains Mono',monospace",
          }}
        >
          ✓ Transaction queued. Sync when online.
        </div>
      )}
      <div className="form-card">
        <div className="form-grid">
          <div className="field">
            <label>Recipient ID</label>
            <input
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="user_002"
            />
          </div>
          <div className="field">
            <label>Amount (₹)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={`Max ₹${txnLimit}`}
            />
          </div>
          <div className="field span2">
            <label>Note (optional)</label>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Rent, groceries…"
            />
          </div>
          <div className="field">
            <label>PIN (to sign)</label>
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="••••"
            />
          </div>
        </div>
        <div
          style={{
            fontSize: 12,
            color: "var(--muted)",
            fontFamily: "'JetBrains Mono',monospace",
            marginTop: 8,
          }}
        >
          AI-assigned offline limit:{" "}
          <strong style={{ color: "var(--teal)" }}>₹{txnLimit}</strong>
        </div>
        <div className="form-actions">
          <button className="btn btn-primary btn-sm" onClick={submit}>
            Queue Transaction →
          </button>
        </div>
      </div>
    </>
  );
}
