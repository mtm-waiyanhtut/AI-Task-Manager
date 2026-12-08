export const API_ENDPOINTS = {
  auth: {
    register: "/auth/register",
    login: "/auth/login",
    me: "/auth/me",
    deactivate: "/auth/me/deactivate",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
  },
  tasks: {
    root: "/tasks",
    byId: (id: number | string) => `/tasks/${id}`,
    stats: "/tasks/stats",
    semanticSearch: "/tasks/semantic-search",
  },
  chat: {
    messages: "/chat/messages",
  },
} as const;
