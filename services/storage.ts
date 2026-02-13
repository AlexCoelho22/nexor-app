// Simulates encryption for local storage security
const SECRET_KEY = "NEXOR_SECURE_KEY";

export const StorageService = {
  save: (key: string, data: any) => {
    try {
      const json = JSON.stringify(data);
      // In a real app, use AES encryption here. Base64 is used for demo encoding.
      const encoded = btoa(unescape(encodeURIComponent(json)));
      localStorage.setItem(`nexor_${key}`, encoded);
    } catch (e) {
      console.error("Storage Error", e);
    }
  },

  load: <T>(key: string): T | null => {
    try {
      const stored = localStorage.getItem(`nexor_${key}`);
      if (!stored) return null;
      const decoded = decodeURIComponent(escape(atob(stored)));
      return JSON.parse(decoded) as T;
    } catch (e) {
      console.error("Load Error", e);
      return null;
    }
  },

  clear: () => {
    localStorage.clear();
  }
};