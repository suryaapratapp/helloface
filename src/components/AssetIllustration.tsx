export const AssetIllustration = ({ size = 56 }: { size?: number }) => (
  <div
    className="relative overflow-hidden rounded-[1.25rem] bg-sky-50"
    style={{ width: size, height: size }}
  >
    <div
      className="absolute left-1/2 top-1/2 rounded-[1.25rem] border border-sky-200 bg-gradient-to-br from-white to-sky-100"
      style={{
        width: size * 0.68,
        height: size * 0.42,
        transform: "translate(-50%, -40%)",
      }}
    />
    <div
      className="absolute left-1/2 top-1/2 rounded-full border-t-2 border-brand-primary"
      style={{
        width: size * 0.92,
        height: size * 0.24,
        transform: "translate(-50%, -118%)",
      }}
    />
  </div>
);
