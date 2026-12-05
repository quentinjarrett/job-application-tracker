export const STATUSES = ["Applied", "Interview", "Offer", "Rejected"] as const;

export type Status = (typeof STATUSES)[number];

export const STATUS_COLORS: Record<
  Status,
  { background: string; text: string; border: string }
> = {
  Applied: {
    background: "#DBEAFE",
    text: "#1D4ED8",
    border: "#93C5FD",
  },
  Interview: {
    background: "#F3E8FF",
    text: "#7E22CE",
    border: "#D8B4FE",
  },
  Offer: {
    background: "#DCFCE7",
    text: "#15803D",
    border: "#86EFAC",
  },
  Rejected: {
    background: "#FEE2E2",
    text: "#B91C1C",
    border: "#FCA5A5",
  },
};
