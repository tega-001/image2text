import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type Status = "idle" | "uploading" | "processing" | "success" | "error";

interface ProcessingStatusProps {
  status: Status;
  message?: string;
}

const statusConfig = {
  idle: {
    icon: null,
    label: "",
    className: "",
  },
  uploading: {
    icon: Loader2,
    label: "Uploading image...",
    className: "status-processing",
  },
  processing: {
    icon: Loader2,
    label: "Extracting text with OCR...",
    className: "status-processing",
  },
  success: {
    icon: CheckCircle2,
    label: "Text extracted successfully",
    className: "status-success",
  },
  error: {
    icon: XCircle,
    label: "Processing failed",
    className: "status-error",
  },
};

export function ProcessingStatus({ status, message }: ProcessingStatusProps) {
  if (status === "idle") return null;

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div className={cn(
      "flex items-center gap-3 px-4 py-3 rounded-lg border fade-in",
      config.className
    )}>
      {Icon && (
        <Icon className={cn(
          "w-5 h-5",
          (status === "uploading" || status === "processing") && "animate-spin"
        )} />
      )}
      <span className="font-medium">
        {message || config.label}
      </span>
    </div>
  );
}