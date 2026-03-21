export interface User {
  userId: string;
  token: string;
  deviceId: string;
  balance: number;
}

export interface Transaction {
  id: string;
  userId: string;
  deviceId: string;
  token: string;
  amount: number;
  recipient: string;
  note: string;
  timestamp: number;
  hash: string;
  status: "pending" | "success" | "failed";
  reason?: string;
}

export interface SyncResult {
  id: string;
  status: "success" | "failed";
  reason?: string;
}

export interface SyncResponse {
  results: SyncResult[];
  riskScore: number;
  newLimit: number;
  newBalance: number;
  newHistory?: Transaction[];
}

export interface ToastItem {
  id: number;
  type: "success" | "error" | "info";
  title: string;
  msg: string;
}
