import { useState, useEffect, useCallback, useRef } from "react";
import type { User, Transaction, SyncResponse, ToastItem } from "./types";
import { generateDeviceId, generateId, generateHash } from "./services/helpers";
import { API_BASE } from "./services/api";
import { LoginPage } from "./components/LoginPage";
import { OverviewTab } from "./components/OverviewTab";
import { SendTab } from "./components/SendTab";
import { HistoryTab } from "./components/HistoryTab";
import { AITab } from "./components/AITab";

let _toastId = 0;

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [activeTab, setActiveTab] = useState<"overview" | "send" | "history" | "ai">("overview");
  const [syncing, setSyncing] = useState(false);
  const [riskScore, setRiskScore] = useState<number | null>(null);
  const [txnLimit, setTxnLimit] = useState<number>(500);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [lastSynced, setLastSynced] = useState<Date | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const syncLock = useRef(false);

  const toast = useCallback((type: ToastItem["type"], title: string, msg: string) => {
    const id = ++_toastId;
    setToasts((t) => [...t, { id, type, title, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  // Init
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) setUser(JSON.parse(savedUser));
    const savedTxns = localStorage.getItem("transactions");
    if (savedTxns) setTransactions(JSON.parse(savedTxns));

    const handleOnline = () => {
      setIsOnline(true);
      // Auto-sync will be triggered by the isOnline state change in a separate effect
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Cross-tab session sync: Logout/Login in one tab affects all
    const handleStorage = (e: StorageEvent) => {
      if (e.key === "user") {
        if (!e.newValue) {
          setUser(null);
        } else {
          setUser(JSON.parse(e.newValue));
        }
      }
    };
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);
  // Auto-Sync when online
  useEffect(() => {
    if (isOnline && user && transactions.some(t => t.status === "pending")) {
      console.log("📡 [Auto-Sync] Internet restored, starting sync...");
      handleSync();
    }
  }, [isOnline, user]); // Only trigger on connectivity restoration or login

  // Notification Polling
  useEffect(() => {
    if (!user || !isOnline) return;

    const poll = async () => {
      try {
        const { getNotifications } = await import("./services/api");
        const notifs = await getNotifications(user.userId, user.token);
        
        if (!Array.isArray(notifs)) {
          console.log("[Polling] Result is not an array (likely error):", notifs);
          if (notifs.message?.includes("Session") || notifs.message?.includes("expired") || notifs.message?.includes("token")) {
            console.warn("[Polling] Session conflict detected! Logging out...");
            toast("error", "Session Conflict", "Logged in from another device. Please sign in again.");
            handleLogout();
          }
          return;
        }

        // Show toasts for unread notifications and refresh profile
        let shouldRefresh = false;
        notifs.forEach((n: any) => {
          if (!n.read && n.id.startsWith("notif_")) {
            if (n.type === "credit") {
              toast("success", n.title, n.message);
              shouldRefresh = true;
            }
          }
        });

        if (shouldRefresh) {
          const res = await fetch(`${API_BASE}/user/${user.userId}/profile`, {
            headers: { "Authorization": `Bearer ${user.token}` }
          });
          const data = await res.json();
          if (res.status === 401) {
            handleLogout();
            return;
          }
          if (res.ok) {
            setUser({ ...user, balance: data.balance });
            setRiskScore(data.riskScore);
            setTxnLimit(data.allowedLimit);
            if (data.newHistory || data.transactionHistory) {
              saveTxns(data.newHistory || data.transactionHistory);
            }
          }
        }
      } catch (err) { /* Silently fail polling */ }
    };

    const interval = setInterval(poll, 10000);
    return () => clearInterval(interval);
  }, [user, isOnline, toast]);

  const handleClearNotifications = async () => {
    if (!user) return;
    try {
      const { markNotificationsRead } = await import("./services/api");
      await markNotificationsRead(user.userId, user.token);
    } catch (e) {
      console.error("Failed to clear notifications");
    }
  };

  // Diagnostic check on load
  useEffect(() => {
    import("./services/api").then(({ checkConnectivity }) => {
      checkConnectivity();
    });
  }, []);

  const saveTxns = (txns: Transaction[]) => {
    setTransactions(txns);
    localStorage.setItem("transactions", JSON.stringify(txns));
  };

  // ── Login ──
  const handleLogin = async (userId: string, pin: string, force = false): Promise<void> => {
    const deviceId = generateDeviceId();
    try {
      const res = await fetch(`${API_BASE}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, pin, deviceId, force }),
      });
      const data = await res.json();
      console.log(`[Login] Status: ${res.status}, Data:`, data);
      
      if (res.status === 409) {
        if (window.confirm(data.message)) {
          return handleLogin(userId, pin, true);
        }
        return;
      }

      if (!res.ok) throw new Error(data.message || "Login failed");
      const u: User = { userId, token: data.token, deviceId, balance: data.balance };
      setUser(u);
      localStorage.setItem("user", JSON.stringify(u));
      toast("success", "Logged in", `Welcome back, ${userId}`);
    } catch (e: unknown) {
      if (e instanceof Error) throw e;
      throw new Error("Network error – check backend");
    }
  };

  const handleSignup = async (userId: string, pin: string) => {
    const deviceId = generateDeviceId();
    try {
      const res = await fetch(`${API_BASE}/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, pin, deviceId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Signup failed");
      // Use the login logic after successful signup
      await handleLogin(userId, pin);
      toast("success", "Account Created", `Welcome to FinSync, ${userId}!`);
    } catch (e: unknown) {
      if (e instanceof Error) throw e;
      throw new Error("Network error – check backend");
    }
  };

  // ── Create transaction (offline) ──
  const createTransaction = async (amount: number, recipient: string, note: string, pin: string) => {
    if (!user) return;
    const now = Date.now();
    const raw = `${user.userId}:${amount}:${recipient}:${now}:${pin}`;
    const hash = await generateHash(raw);
    const txn: Transaction = {
      id: generateId(),
      userId: user.userId,
      deviceId: user.deviceId,
      token: user.token,
      amount,
      recipient,
      note,
      timestamp: now,
      hash,
      status: "pending",
    };
    const next = [...transactions, txn];
    saveTxns(next);

    if (isOnline) {
      console.log("⚡ [Fast-Sync] Online, syncing immediately...");
      handleSync(next, pin); // Pass the PIN for immediate verification
    } else {
      toast("info", "Transaction queued", `₹${amount} → ${recipient} saved offline`);
    }
  };

  // ── Sync ──
  const handleSync = async (overrideTxns?: Transaction[], providedPin?: string) => {
    if (!user || !isOnline) {
      if (!overrideTxns) toast("error", "Offline", "Cannot sync without internet");
      return;
    }
    const currentTxns = overrideTxns || transactions;
    const pending = currentTxns.filter((t) => t.status === "pending");
    if (!pending.length) {
      if (!overrideTxns) toast("info", "Nothing to sync", "No pending transactions");
      return;
    }
    if (syncLock.current) return;
    syncLock.current = true;
    setSyncing(true);
    try {
      const res = await fetch(`${API_BASE}/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.userId,
          token: user.token,
          deviceId: user.deviceId,
          transactions: pending,
          pin: providedPin, // Send PIN if available (e.g. from createTransaction)
        }),
      });
      const data: SyncResponse = await res.json();
      if (res.status === 401) {
        toast("error", "Session Conflict", "Logged in elsewhere. Please sign in again.");
        handleLogout();
        return;
      }
      if (!res.ok) throw new Error((data as any).message || "Sync failed");
      if (data.newHistory) {
        // Merge backend history with any local state that might not be on server yet
        const merged = [...data.newHistory];
        currentTxns.forEach(local => {
          if (!merged.find(m => m.id === local.id)) {
            merged.push(local);
          }
        });
        saveTxns(merged);
      } else {
        const updated = currentTxns.map((txn: Transaction) => {
          const r = data.results.find((x: any) => x.id === txn.id);
          return r ? { ...txn, status: r.status, reason: r.reason } : txn;
        });
        saveTxns(updated);
      }
      setRiskScore(data.riskScore);
      setTxnLimit(data.newLimit);
      const u = { ...user, balance: data.newBalance };
      setUser(u);
      localStorage.setItem("user", JSON.stringify(u));
      setLastSynced(new Date());

      if (data.results) {
        const succeededResults = data.results.filter((r: any) => r.status === "success");
        const succeeded = succeededResults.length;
        const failed = data.results.filter((r: any) => r.status === "failed").length;
        toast("success", "Sync complete", `✓ ${succeeded} success • ✗ ${failed} failed`);
      } else {
        toast("success", "Sync complete", "History refreshed from server");
      }
    } catch (e: any) {
      if (e.message?.includes("401") || e.status === 401) {
        toast("error", "Session Conflict", "Logged in elsewhere. Please sign in again.");
        handleLogout();
      } else {
        toast("error", "Sync error", "Failed to reach server");
      }
    } finally {
      setSyncing(false);
      syncLock.current = false;
    }
  };

  const handleAddMoney = async (amount: number) => {
    if (!user) return;
    try {
      const { addMoney } = await import("./services/api");
      const data = await addMoney(user.userId, amount, user.token);
      const u = { ...user, balance: data.newBalance };
      setUser(u);
      localStorage.setItem("user", JSON.stringify(u));
      toast("success", "Money Added", `₹${amount} added successfully!`);
    } catch (e) {
      toast("error", "Error", "Failed to add money");
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("user");
    setTransactions([]);
  };

  if (!user) return <LoginPage onLogin={handleLogin} onSignup={handleSignup} />;

  const pending = transactions.filter((t) => t.status === "pending");
  const riskLevel =
    riskScore === null
      ? "N/A"
      : riskScore < 200
        ? "Low"
        : riskScore < 500
          ? "Medium"
          : "High";
  const riskColor =
    riskScore === null
      ? "#6b6b8a"
      : riskScore < 200
        ? "#22c55e"
        : riskScore < 500
          ? "#f59e0b"
          : "#ef4444";
  return (
    <div className="dashboard">
      {/* Topbar */}
      <header className="topbar">
        <div className="topbar-brand" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
          <button className="menu-btn">☰</button>
          <div className="topbar-logo">F</div>
          <span className="topbar-name">
            Fin<span>Sync</span>
          </span>
        </div>
        <div className="topbar-right">
          <div className="online-badge">
            <div className={`dot ${isOnline ? "online" : "offline"}`} />
            {isOnline ? "Online" : "Offline"}
          </div>
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </header>

      <div className="main-content">
        {/* Sidebar Overlay */}
        {isSidebarOpen && (
          <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
        )}

        {/* Sidebar */}
        <aside className={`sidebar ${isSidebarOpen ? "open" : ""}`}>
          {(["overview", "send", "history", "ai"] as const)
            .map((tab) =>
            ({
              overview: { icon: "◈", label: "Overview" },
              send: { icon: "↗", label: "Send Money" },
              history: { icon: "◎", label: "History" },
              ai: { icon: "⬡", label: "AI Insights" },
            }[tab])
            )
            .map(({ icon, label }, i) => (
              <button
                key={i}
                className={`nav-item ${activeTab === ["overview", "send", "history", "ai"][i] ? "active" : ""
                  }`}
                onClick={() => {
                  setActiveTab(["overview", "send", "history", "ai"][i] as typeof activeTab);
                  setIsSidebarOpen(false);
                }}
              >
                <span className="nav-icon">{icon}</span> {label}
              </button>
            ))}
          <div style={{ flexGrow: 1 }} />
          <div
            style={{
              padding: "16px 14px",
              borderTop: "1px solid var(--border)",
              marginTop: "auto",
            }}
          >
            <div
              style={{
                fontSize: 12,
                color: "var(--muted)",
                fontFamily: "'JetBrains Mono',monospace",
                lineHeight: 1.6,
              }}
            >
              <div>
                User: <span style={{ color: "var(--text)" }}>{user.userId}</span>
              </div>
              <div style={{ marginTop: 4 }}>
                Device:{" "}
                <span style={{ color: "var(--text)", fontSize: 10 }}>{user.deviceId}</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Content */}
        <main className="content">
          {activeTab === "overview" && (
            <OverviewTab
              user={user}
              pending={pending}
              riskScore={riskScore}
              riskLevel={riskLevel}
              riskColor={riskColor}
              txnLimit={txnLimit}
              isOnline={isOnline}
              syncing={syncing}
              onSync={handleSync}
              lastSynced={lastSynced}
              onNavigate={setActiveTab}
              onAddMoney={handleAddMoney}
            />
          )}
          {activeTab === "send" && <SendTab onSubmit={createTransaction} txnLimit={txnLimit} />}
          {activeTab === "history" && <HistoryTab transactions={transactions} user={user} />}
          {activeTab === "ai" && (
            <AITab
              riskScore={riskScore}
              riskLevel={riskLevel}
              riskColor={riskColor}
              txnLimit={txnLimit}
              transactions={transactions}
            />
          )}
        </main>
      </div>

      {/* Toasts */}
      <div className="toast-stack">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            <div className="toast-content">
              <div className="toast-title">{t.title}</div>
              <div style={{ color: "var(--muted)", fontSize: "14px" }}>{t.msg}</div>
            </div>
            {t.type === "success" && (
              <button
                className="toast-ok"
                onClick={() => {
                  handleClearNotifications();
                  setToasts((prev) => prev.filter((x) => x.id !== t.id));
                }}
              >
                OK
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
