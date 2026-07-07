import  { AxiosError } from "axios";
import type { InternalAxiosRequestConfig } from "axios";
import { API_ROUTES } from "@/constants/route.constants";
import {api} from "./api"

let isRefreshing = false;
type RetryRequestConfig = InternalAxiosRequestConfig & {
    _retry?: boolean;
};

type FailedQueueItem = {
    resolve: () => void;
    reject: (error: unknown) => void;
};

let failedQueue: FailedQueueItem[] = [];

const skipRefreshUrls:Set<string> = new Set([
    API_ROUTES.AUTH.LOGIN,
    API_ROUTES.AUTH.REFRESH,
    API_ROUTES.AUTH.LOGOUT,
    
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

console.log("Registering response interceptor");

api.interceptors.response.use(
    (response) => response,
    
    async (error: AxiosError) => {
        const originalRequest = error.config as RetryRequestConfig | undefined;
        console.log("original request ", originalRequest)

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
                await api.post(API_ROUTES.AUTH.REFRESH);
                processQueue(null);
                isRefreshing = false;
                return api(originalRequest);
            } catch (refreshError) {
                processQueue(refreshError);
                isRefreshing = false;

                if (window.location.pathname === API_ROUTES.PAGE.LANDING || window.location.pathname ===API_ROUTES.PAGE.SIGNUPUP) {
                    return Promise.reject(refreshError);
                }
                
                if (
                    typeof window !== "undefined" &&
                    window.location.pathname !== API_ROUTES.AUTH.REDIRECT_TO_LOGIN
                ) {
                    window.location.href = API_ROUTES.AUTH.REDIRECT_TO_LOGIN;
                }
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    },
);


