export const generateDeviceId = (): string => {
  const stored = localStorage.getItem("deviceId");
  if (stored) return stored;
  const id = "DEV-" + Math.random().toString(36).substring(2, 12).toUpperCase();
  localStorage.setItem("deviceId", id);
  return id;
};

export const generateId = (): string =>
  "TXN-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6).toUpperCase();

export const generateHash = (data: string): string => {
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const ch = data.charCodeAt(i);
    hash = (hash << 5) - hash + ch;
    hash |= 0;
  }
  return Math.abs(hash).toString(16).toUpperCase();
};
