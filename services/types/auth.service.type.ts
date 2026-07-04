export interface SignupPayload {
    fullName: string;
    email: string;
    password: string;
}

export interface EmailPayload {
    email: string;
}

export interface OtpPayload {
    email: string;
    otp: string;
}

export interface ResetPasswordPayload {
    email: string;
    password: string;
    confirmPassword: string;
}

export interface LoginPayload {
    email: string;
    password: string;
    remember_me: boolean;
}