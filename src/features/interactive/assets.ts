/** Адреса моделей. Vite добавляет к имени файла хеш содержимого, поэтому кеш вечный. */
const files = import.meta.glob<string>("./models/*.glb", {
  eager: true,
  import: "default",
  query: "?url&no-inline",
});

export const MODEL_URLS: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.replace(/^.*\/|\.glb$/g, ""), url]),
);
