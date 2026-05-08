type StorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
  clear: () => void;
  key: (index: number) => string | null;
  length: number;
};

const createMemoryStorage = (): StorageLike => {
  const store = new Map<string, string>();

  return {
    get length() {
      return store.size;
    },
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
    key: (index) => Array.from(store.keys())[index] ?? null,
  };
};

const needsShim = (value: unknown) =>
  typeof value !== "object" ||
  value === null ||
  typeof (value as Partial<StorageLike>).getItem !== "function" ||
  typeof (value as Partial<StorageLike>).setItem !== "function";

const applyStorageShim = (key: "localStorage" | "sessionStorage") => {
  const current = Reflect.get(globalThis, key);
  if (!needsShim(current)) return;

  Reflect.set(globalThis, key, createMemoryStorage());
};

applyStorageShim("localStorage");
applyStorageShim("sessionStorage");

