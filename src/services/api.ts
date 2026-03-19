export const API_BASE = (import.meta.env.VITE_API_URL as string) || "http://localhost:4000";

export const signup = async (userId: string, pin: string, deviceId: string) => {
  const res = await fetch(`${API_BASE}/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, pin, deviceId }),
  });
  return res;
};
