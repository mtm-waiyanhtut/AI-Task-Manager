import axios from "axios";
import { attachInterceptors } from "./interceptors";

const baseURL = import.meta.env.VITE_API_BASE_URL;

export const apiClient = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

attachInterceptors(apiClient);
