"use client";

interface ContentionCardProps {
  contentionId: string;
  subject: string;
  description?: string;
  status: "InQueue" | "Accepted" | "Rejected";
  onViewDetails?: () => void;
  presentedTo: string;
  presentedAt: string;
}

const statusConfig = {
  InQueue: {
    borderColor: "border-blue-500",
    textColor: "text-blue-400",
    bgColor: "bg-blue-500/10",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z"
      />
    ),
    label: "In Queue",
  },
  Accepted: {
    borderColor: "border-green-500",
    textColor: "text-green-400",
    bgColor: "bg-green-500/10",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M5 13l4 4L19 7"
      />
    ),
    label: "Accepted",
  },
  Rejected: {
    borderColor: "border-red-500",
    textColor: "text-red-400",
    bgColor: "bg-red-500/10",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M6 18L18 6M6 6l12 12"
      />
    ),
    label: "Rejected",
  },
};

export function ContentionCard({
  contentionId,
  subject,
  description,
  status,
  onViewDetails,
  presentedTo,
  presentedAt,
}: ContentionCardProps) {
  const config = statusConfig[status];

  return (
    <div
      key={contentionId}
      className={`
        group relative flex flex-col gap-4 p-6 rounded-xl
        border-2 transition-all duration-300
        bg-card/50 backdrop-blur-sm
        hover:bg-card/70 hover:shadow-lg
        ${config.borderColor}
      `}
    >
      {/* Status Badge with Icon */}
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <svg
            className={`w-6 h-6 flex-shrink-0 ${config.textColor}`}
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            {config.icon}
          </svg>

          {/* Status Badge */}
          <div
            className={`px-3 py-1 rounded-full text-xs font-semibold ${config.bgColor} ${config.textColor}`}
          >
            {config.label}
          </div>
        </div>
        <div className="flex flex-col text-right space-y-1">
          <p className="text-xs text-muted-foreground source-code-pro">
            Presented To: <span className="font-medium">{presentedTo}</span>
          </p>
          <p className="text-xs text-muted-foreground source-code-pro">
            Raised At: <span className="font-medium">{presentedAt}</span>
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1">
        {/* Heading */}
        <h3 className="mb-2 text-lg font-semibold tracking-tight text-foreground source-code-pro">
          {subject || "Untitled Contention"}
        </h3>

        {/* Description Preview */}
        <p className="mb-4 text-sm text-muted-foreground line-clamp-2 source-code-pro">
          {description
            ? description.slice(0, 100) +
              (description.length > 100 ? "..." : "")
            : "No description provided."}
        </p>
      </div>

      {/* Action Button */}
      <button
        onClick={onViewDetails}
        className={`
          inline-flex items-center gap-2 text-sm font-medium
          transition-colors duration-200
          ${config.textColor}
          hover:opacity-80 active:opacity-60 cursor-pointer
        `}
      >
        View Details
        <svg
          className="w-4 h-4"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
          />
        </svg>
      </button>
    </div>
  );
}

export default ContentionCard;
