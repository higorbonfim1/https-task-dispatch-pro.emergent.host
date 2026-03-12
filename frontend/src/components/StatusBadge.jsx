import { Badge } from "@/components/ui/badge";
import { STATUS_BADGE_CLASS } from "@/data/constants";

export const StatusBadge = ({ status, testId }) => {
  return (
    <Badge
      className={`border ${STATUS_BADGE_CLASS[status] || "text-slate-700 bg-slate-100 border-slate-200"}`}
      data-testid={testId}
    >
      {status}
    </Badge>
  );
};
