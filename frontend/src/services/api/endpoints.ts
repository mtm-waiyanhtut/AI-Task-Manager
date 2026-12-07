export const API_ENDPOINTS = {
  auth: {
    register: "/auth/register",
    login: "/auth/login",
    me: "/auth/me",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
  },
  tasks: {
    root: "/tasks",
    byId: (id: number | string) => `/tasks/${id}`,
    stats: "/tasks/stats",
    semanticSearch: "/tasks/semantic-search",
  },
} as const;
