import { statusPalette } from "@/theme";
import { AssetStatus, LifecycleTone } from "@/types/domain";
import { statusMeta } from "@/utils/status";

export const StatusChip = ({
  tone,
  label,
}: {
  tone: LifecycleTone;
  label: string;
}) => {
  const palette = statusPalette[tone];

  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${palette.bg} ${palette.text} ${palette.border}`}>
      <span className={`h-2 w-2 rounded-full ${palette.dot}`} />
      {label}
    </span>
  );
};

export const AssetStatusChip = ({ status }: { status: AssetStatus }) => (
  <StatusChip tone={statusMeta[status].tone} label={statusMeta[status].label} />
);
