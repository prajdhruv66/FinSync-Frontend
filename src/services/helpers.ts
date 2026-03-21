export const generateDeviceId = (): string => {
  const stored = localStorage.getItem("deviceId");
  if (stored) return stored;
  const id = "DEV-" + Math.random().toString(36).substring(2, 12).toUpperCase();
  localStorage.setItem("deviceId", id);
  return id;
};

export const generateId = (): string =>
  "TXN-" + crypto.randomUUID().split("-")[0].toUpperCase() + "-" + Date.now().toString().slice(-6);

export const generateHash = async (data: string): Promise<string> => {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(data);
  const hashBuffer = await crypto.subtle.digest("SHA-256", bytes);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
};
