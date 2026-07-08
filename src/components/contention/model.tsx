"use client"

interface ContentionModalProps {
  isOpen: boolean
  onClose: () => void
  subject: string
  description: string
  status: "InQueue" | "Accepted" | "Rejected"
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
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />,
    label: "Accepted",
  },
  Rejected: {
    borderColor: "border-red-500",
    textColor: "text-red-400",
    bgColor: "bg-red-500/10",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />,
    label: "Rejected",
  },
}

export function ContentionModal({ isOpen, onClose, subject, description, status }: ContentionModalProps) {
  if (!isOpen) return null

  const config = statusConfig[status]

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60 z-40 transition-opacity" onClick={onClose} aria-hidden="true" />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className={`
            relative w-full max-w-3xl rounded-2xl border-2
            bg-black/80 backdrop-blur-xl
            shadow-2xl shadow-green-500/10
            p-8
            ${config.borderColor}
          `}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 text-gray-400 hover:text-white transition cursor-pointer"
            aria-label="Close modal"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Header with Status Icon */}
          <div className="flex items-start gap-4 mb-6">
            <svg
              className={`w-8 h-8 flex-shrink-0 ${config.textColor}`}
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {config.icon}
            </svg>

            <div className="flex-1">
              <h2 className="text-2xl font-bold text-white mb-2 gothic">{subject}</h2>
              <div
                className={`
                  inline-block px-3 py-1 rounded-full text-xs font-semibold
                  ${config.bgColor}
                  ${config.textColor}
                `}
              >
                {config.label}
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-green-600/0 via-green-600/30 to-green-600/0 mb-6" />

          {/* Description */}
          <div className="mb-8">
            <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide mb-3">Description</h3>
            <p className="text-gray-200 leading-relaxed source-code-pro">{description || "No description provided."}</p>
          </div>

          {/* Footer with Action Button */}
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className={`
                px-4 py-2 rounded-lg font-medium transition-colors
                border border-green-600/30 text-green-400
                hover:bg-green-600/10 hover:border-green-500/50 cursor-pointer
              `}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default ContentionModal;
