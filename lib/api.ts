// lib/api.ts
import axios from "axios";

export type ApiResponse<T> = { success: boolean; message: string; data: T };
export type PaginatedResult<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
};

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api",
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data;
    return Promise.reject({
      message: data?.message ?? data?.error ?? "Something went wrong",
    });
  }
);

export default api;
