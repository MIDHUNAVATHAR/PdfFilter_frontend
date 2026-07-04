import Axios, { AxiosError } from "axios";
import type { InternalAxiosRequestConfig } from "axios";

export const api = Axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    headers: {
        "Content-Type": "application/json",
    },
    withCredentials: true,
});

let isRefreshing = false;
type RetryRequestConfig = InternalAxiosRequestConfig & {
    _retry?: boolean;
};

type FailedQueueItem = {
    resolve: () => void;
    reject: (error: unknown) => void;
};

let failedQueue: FailedQueueItem[] = [];

const skipRefreshUrls = new Set([
    "/auth/login",
    "/auth/verify",
    "/auth/refresh",
    "/auth/logout",
]);

const processQueue = (error: unknown) => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve();
        }
    });
    failedQueue = [];
};

api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const originalRequest = error.config as RetryRequestConfig | undefined;

        if (!originalRequest) {
            return Promise.reject(error);
        }

        const requestUrl = originalRequest.url ?? "";
        const shouldRefresh =
            error.response?.status === 401 &&
            !originalRequest._retry &&
            !skipRefreshUrls.has(requestUrl);

        if (shouldRefresh) {
            originalRequest._retry = true;

            if (isRefreshing) {
                return new Promise<void>((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                })
                    .then(() => {
                        return api(originalRequest);
                    })
                    .catch((err) => {
                        return Promise.reject(err);
                    });
            }

            isRefreshing = true;

            try {
                await api.post("/auth/refresh");
                processQueue(null);
                isRefreshing = false;
                return api(originalRequest);
            } catch (refreshError) {
                processQueue(refreshError);
                isRefreshing = false;

                if (
                    typeof window !== "undefined" &&
                    window.location.pathname !== "/signin"
                ) {
                    window.location.href = "/signin";
                }
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    },
);
