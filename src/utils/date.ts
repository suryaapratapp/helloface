export const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));

export const formatDateTime = (value: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));

export const timeAgo = (value: string) => {
  const deltaMs = Date.now() - new Date(value).getTime();
  const minutes = Math.max(1, Math.round(deltaMs / 60000));

  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.round(hours / 24);
  return `${days}d ago`;
};

export const getDaysUntil = (value?: string) => {
  if (!value) return null;
  const target = new Date(value).getTime();
  const now = Date.now();
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
};

export const getDaysSince = (value?: string) => {
  if (!value) return null;
  const target = new Date(value).getTime();
  const now = Date.now();
  return Math.max(0, Math.floor((now - target) / (1000 * 60 * 60 * 24)));
};

export const addDays = (value: string, days: number) => {
  const date = new Date(value);
  date.setDate(date.getDate() + days);
  return date.toISOString();
};

export const toDateInputValue = (value?: string) => {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
};

export const toIsoDateStart = (value: string) => new Date(`${value}T09:00:00.000Z`).toISOString();

export const isToday = (value?: string) => getDaysSince(value) === 0;

export const pluralise = (value: number, singular: string, plural = `${singular}s`) =>
  value === 1 ? singular : plural;
