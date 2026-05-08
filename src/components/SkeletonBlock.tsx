export const SkeletonBlock = ({
  height = 16,
  className = "",
}: {
  height?: number;
  className?: string;
}) => (
  <div
    className={`animate-pulse rounded-2xl bg-slate-200 ${className}`}
    style={{ height }}
  />
);
