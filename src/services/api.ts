const rawApiUrl = (import.meta.env.VITE_API_URL as string) || "https://seven-webs-taste.loca.lt" || "http://10.105.82.211:4000";
// If we are on a network IP but the API URL is still localhost, override it
export const API_BASE = (window.location.hostname !== "localhost" && rawApiUrl.includes("localhost"))
  ? rawApiUrl.replace("localhost", window.location.hostname)
  : rawApiUrl;

export const checkConnectivity = async () => {
  console.log(`[Connectivity] Testing connection to ${API_BASE}/health`);
  try {
    const res = await fetch(`${API_BASE}/health`);
    const data = await res.json();
    console.log(`[Connectivity] Backend reached! Status:`, data);
    return true;
  } catch (err) {
    console.error(`[Connectivity] Cannot reach backend at ${API_BASE}/health`, err);
    return false;
  }
};

export const signup = async (userId: string, pin: string, deviceId: string) => {
  console.log(`[API] Attempting signup at: ${API_BASE}/signup`);
  try {
    const res = await fetch(`${API_BASE}/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, pin, deviceId }),
    });
    console.log(`[API] Signup response status: ${res.status}`);
    return res;
  } catch (err) {
    console.error(`[API] Signup FETCH FAILED for ${API_BASE}/signup`, err);
    throw err;
  }
};

export const addMoney = async (userId: string, amount: number) => {
  try {
    const res = await fetch(`${API_BASE}/user/${userId}/add-money`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount }),
    });
    return res.json();
  } catch (err) {
    console.error(`[API] Add money failed`, err);
    throw err;
  }
};

export const getNotifications = async (userId: string) => {
  try {
    const res = await fetch(`${API_BASE}/user/${userId}/notifications`);
    return res.json();
  } catch (err) {
    throw err;
  }
};

export const markNotificationsRead = async (userId: string) => {
  const res = await fetch(`${API_BASE}/user/${userId}/notifications/read`, {
    method: "POST",
    headers: { "Content-Type": "application/json" }
  });
  return res.json();
};
