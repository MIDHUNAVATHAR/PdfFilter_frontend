

export const BASE_API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const API_ROUTES = {
    AUTH: {
        SIGNUP: "/auth/signup",
        VERIFY_SIGNUP: "/auth/verify-signup",
        RESEND_OTP: "/auth/resend-otp",
        FORGOT_PASSWORD: "/auth/forgot-password",
        VERIFY_FORGOT_PASSWORD: "/auth/verify-forgot-password",
        RESET_PASSWORD: "/auth/reset-password",
        LOGIN: "/auth/login",
        LOGOUT: "/auth/logout",
        VERIFY: "/auth/verify",
        REFRESH:"/auth/refresh",
        REDIRECT_TO_LOGIN:"/signin"
    },
    PDF: {
        UPLOAD: "/pdf/upload",
        EXTRACT: "/pdf/extract",
        getPageImageUrl: (pdfId: string, pageNumber: number) =>
        `${BASE_API_URL}/pdf/page/${pdfId}/${pageNumber}`,

        getDownloadUrl: (downloadPath: string) =>
        `${BASE_API_URL}${downloadPath}`,
  
    },
    PAGE:{
        LANDING:"/",
        SIGNUPUP:"/signup",
    }

} as const;