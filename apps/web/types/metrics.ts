export type AdminMetrics = {
  filters: {
    startDate: string | null;
    endDate: string | null;
  };
  users: {
    total: number;
  };
  companies: {
    total: number;
    pending: number;
    approved: number;
  };
  candidates: {
    total: number;
  };
  jobs: {
    total: number;
    pendingReview: number;
    published: number;
    rejected: number;
  };
  applications: {
    total: number;
  };
};

export type ApiResponse<T> = {
  status: "ok" | "error";
  data?: T;
  message?: string;
};
