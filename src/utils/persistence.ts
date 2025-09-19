type Persistence = {
  setItem(key: string, value: string): Promise<void>;
  getItem(key: string): Promise<string | null>;
  removeItem(key: string): Promise<void>;
  clear(): Promise<void>;
};

export const persistence: Persistence = {
  setItem(key, value) {
    return Promise.resolve().then(() => {
      localStorage.setItem(key, value);
    });
  },
  getItem(key) {
    return Promise.resolve().then(() => {
      return localStorage.getItem(key);
    });
  },
  removeItem(key) {
    return Promise.resolve().then(() => {
      localStorage.removeItem(key);
    });
  },
  clear() {
    return Promise.resolve().then(() => {
      localStorage.clear();
    });
  },
};