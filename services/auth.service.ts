import { api } from "./api";
import type {SignupPayload,OtpPayload,EmailPayload,ResetPasswordPayload,LoginPayload} from "./types/auth.service.type.ts"
import type { API_RESPONSE } from "./types/common.types";
import { API_ROUTES } from "@/constants/route.constants";



export const AuthService = {
  signup: (data: SignupPayload) =>{
    const response = api.post(API_ROUTES.AUTH.SIGNUP, data)
    return response;
  },

  verifyOtp: (data: OtpPayload) =>{
     const response = api.post<API_RESPONSE<{}>>(API_ROUTES.AUTH.VERIFY_SIGNUP, data)
     return response;

  },

  resendOtp: (data: EmailPayload) =>{
     const response = api.post<API_RESPONSE<{}>>(API_ROUTES.AUTH.RESEND_OTP, data);
     return response;
  },
    

  forgotPassword: (data: EmailPayload) =>{
      const response = api.post<API_RESPONSE<{}>>(API_ROUTES.AUTH.FORGOT_PASSWORD, data);
      return response;
  },
    

  verifyForgotPassword: (data: OtpPayload) =>{
      const response = api.post<API_RESPONSE<{}>>(API_ROUTES.AUTH.VERIFY_FORGOT_PASSWORD, data);
      return response;
  },
    

  resetPassword: (data: ResetPasswordPayload) =>{
      const response = api.post<API_RESPONSE<{}>>(API_ROUTES.AUTH.RESET_PASSWORD, data);
      return response
  },
    

  login: (data: LoginPayload) =>{
     const response =  api.post<API_RESPONSE<{}>>(API_ROUTES.AUTH.LOGIN, data);
     return response;
  },
   

  logout: () =>{
    const response = api.post<API_RESPONSE<{}>>(API_ROUTES.AUTH.LOGOUT);
    return response;
  },
    

  verify: () =>{
    const response =  api.get<API_RESPONSE<{}>>(API_ROUTES.AUTH.VERIFY);
    return response
  },
   
};

