import { api } from "./api";

interface SignupPayload {
    fullName: string;
    email: string;
    password: string;
}

interface EmailPayload {
    email: string;
}

interface OtpPayload {
    email: string;
    otp: string;
}

interface ResetPasswordPayload {
    email: string;
    password: string;
    confirmPassword: string;
}

interface LoginPayload {
    email: string;
    password: string;
    remember_me: boolean;
}

export const AuthService = {
    signup(data: SignupPayload) {
        return api.post("/auth/signup", data);
    },
    verifyOtp(data: OtpPayload) {
        return api.post("/auth/verify-signup", data);
    },
    resendOtp(data: EmailPayload) {
        return api.post("/auth/resend-otp", data);
    },
    forgotPassword(data: EmailPayload) {
        return api.post("/auth/forgot-password", data);
    },
    verifyForgotPassword(data: OtpPayload) {
        return api.post("/auth/verify-forgot-password", data);
    },
    resetPassword(data: ResetPasswordPayload) {
        return api.post("/auth/reset-password", data);
    },
    login(data: LoginPayload) {
        return api.post("/auth/login", data);
    },
    logout() {
        return api.post("/auth/logout");
    },
    verify() {
        return api.get("/auth/verify");
    },
};
