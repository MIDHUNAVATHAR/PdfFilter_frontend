// components/ForgotPassword.tsx
"use client";

import { useRouter } from "next/navigation";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import axios from "axios";
import { AuthService } from "@/services/auth.service";
import {
    Shield,
    Clock,
    RefreshCw,
    CheckCircle,
    Mail,
    Eye,
    EyeOff,
    ArrowLeft,
    Key,
} from "lucide-react";

interface OTPInputProps {
    length?: number;
    onComplete: (otp: string) => void;
    disabled?: boolean;
}

const OTPInput: React.FC<OTPInputProps> = ({
    length = 6,
    onComplete,
    disabled = false,
}) => {
    const [otp, setOtp] = useState<string[]>(new Array(length).fill(""));
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    const handleChange = (index: number, value: string) => {
        if (disabled) return;
        if (!/^\d*$/.test(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value.slice(-1);
        setOtp(newOtp);

        if (value && index < length - 1) {
            inputRefs.current[index + 1]?.focus();
        }

        const filled = newOtp.every((digit) => digit !== "");
        if (filled) {
            onComplete(newOtp.join(""));
        }
    };

    const handleKeyDown = (
        index: number,
        e: React.KeyboardEvent<HTMLInputElement>,
    ) => {
        if (disabled) return;
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        if (disabled) return;
        e.preventDefault();
        const pastedData = e.clipboardData.getData("text").slice(0, length);
        if (!/^\d+$/.test(pastedData)) return;

        const newOtp = [...otp];
        for (let i = 0; i < Math.min(pastedData.length, length); i++) {
            newOtp[i] = pastedData[i];
        }
        setOtp(newOtp);

        const nextIndex = Math.min(pastedData.length, length - 1);
        inputRefs.current[nextIndex]?.focus();

        const filled = newOtp.every((digit) => digit !== "");
        if (filled) {
            onComplete(newOtp.join(""));
        }
    };

    return (
        <div className="flex gap-2 sm:gap-3 justify-center">
            {otp.map((digit, index) => (
                <input
                    key={index}
                    ref={(el) => {
                        inputRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={handlePaste}
                    className="w-10 h-12 sm:w-14 sm:h-16 text-center text-xl sm:text-2xl font-bold border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition outline-none bg-white"
                    autoFocus={index === 0}
                    disabled={disabled}
                />
            ))}
        </div>
    );
};

const ForgotPassword = () => {
    const router = useRouter();

    // Step management
    const [step, setStep] = useState<"email" | "otp" | "reset">("email");

    // Email step
    const [email, setEmail] = useState("");
    const [emailError, setEmailError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // OTP step
    const [timeLeft, setTimeLeft] = useState(300);
    const [isExpired, setIsExpired] = useState(false);
    const [otpError, setOtpError] = useState("");
    const [isVerifying, setIsVerifying] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [otpResetKey, setOtpResetKey] = useState(0);

    // Reset password step
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [passwordError, setPasswordError] = useState("");
    const [isResetting, setIsResetting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const redirectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
        null,
    );
    const isVerifyingRef = useRef(false);
    const lastVerificationRef = useRef("");

    useEffect(() => {
        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }

            if (redirectTimeoutRef.current) {
                clearTimeout(redirectTimeoutRef.current);
            }
        };
    }, []);

    // Format time as MM:SS
    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    };

    const getErrorMessage = (error: unknown): string => {
        if (axios.isAxiosError(error)) {
            return (
                error.response?.data?.message ??
                "Something went wrong. Please try again."
            );
        }

        if (error instanceof Error) {
            return error.message;
        }

        return "Something went wrong. Please try again.";
    };

    // Timer effect
    useEffect(() => {
        if (step === "otp") {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }

            timerRef.current = setInterval(() => {
                setTimeLeft((prevTime) => {
                    if (prevTime <= 1) {
                        setIsExpired(true);
                        setOtpError(
                            "OTP has expired. Please request a new one.",
                        );
                        clearInterval(timerRef.current!);
                        return 0;
                    }
                    return prevTime - 1;
                });
            }, 1000);

            return () => {
                if (timerRef.current) {
                    clearInterval(timerRef.current);
                    timerRef.current = null;
                }
            };
        }
    }, [step]);

    // Handle email submission
    const handleEmailSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email) {
            setEmailError("Please enter your email address");
            return;
        }

        if (!/\S+@\S+\.\S+/.test(email)) {
            setEmailError("Please enter a valid email address");
            return;
        }

        try {
            setIsSubmitting(true);
            setEmailError("");

            await AuthService.forgotPassword({ email });

            setStep("otp");
            setTimeLeft(300);
            setIsExpired(false);
            setOtpResetKey((key) => key + 1);
            setOtpError("");
        } catch (error) {
            setEmailError(getErrorMessage(error));
        } finally {
            setIsSubmitting(false);
        }
    };

    // Handle OTP verification
    const handleOTPComplete = (otpValue: string) => {
        if (isVerifyingRef.current || isVerifying) return;

        setOtpError("");
        if (otpValue.length === 6) {
            handleVerifyOTP(otpValue);
        }
    };

    const handleVerifyOTP = async (otpValue: string) => {
        if (
            isVerifyingRef.current ||
            lastVerificationRef.current === otpValue
        ) {
            return;
        }

        if (isExpired) {
            setOtpError("OTP has expired.");
            return;
        }

        try {
            isVerifyingRef.current = true;
            lastVerificationRef.current = otpValue;
            setIsVerifying(true);
            setOtpError("");

            await AuthService.verifyForgotPassword({ email, otp: otpValue });

            setStep("reset");
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
        } catch (error) {
            lastVerificationRef.current = "";
            setOtpError(getErrorMessage(error));
        } finally {
            isVerifyingRef.current = false;
            setIsVerifying(false);
        }
    };

    // Handle resend OTP
    const handleResendOTP = async () => {
        if (isResending) return;

        setIsResending(true);
        setOtpError("");
        setOtpResetKey((key) => key + 1);
        lastVerificationRef.current = "";
        setIsExpired(false);
        setTimeLeft(300);

        try {
            await AuthService.forgotPassword({ email });

            setTimeLeft(300);
            setIsExpired(false);
            setOtpError("");
        } catch (error) {
            setOtpError(getErrorMessage(error));
        } finally {
            setIsResending(false);
        }
    };

    // Handle password reset
    const handlePasswordReset = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validate passwords
        if (newPassword.length < 8) {
            setPasswordError("Password must be at least 8 characters long");
            return;
        }

        if (newPassword !== confirmPassword) {
            setPasswordError("Passwords do not match");
            return;
        }

        try {
            setIsResetting(true);
            setPasswordError("");

            await AuthService.resetPassword({
                email,
                password: newPassword,
                confirmPassword,
            });

            setIsSuccess(true);

            redirectTimeoutRef.current = setTimeout(() => {
                router.push("/signin");
            }, 2000);
        } catch (error) {
            setPasswordError(getErrorMessage(error));
        } finally {
            setIsResetting(false);
        }
    };

    // Render email step
    const renderEmailStep = () => (
        <>
            <div className="text-center mb-8">
                <div className="w-16 h-16 mx-auto rounded-full bg-blue-100 flex items-center justify-center mb-4">
                    <Key className="w-8 h-8 text-blue-600" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                    Forgot Password?
                </h1>
                <p className="text-gray-600 text-sm">
                    Enter your email address and we&apos;ll send you a
                    verification code
                </p>
            </div>

            <form onSubmit={handleEmailSubmit}>
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address
                    </label>
                    <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setEmailError("");
                            }}
                            placeholder="you@example.com"
                            className={`w-full pl-10 pr-4 py-3 border-2 rounded-xl focus:ring-4 focus:ring-blue-100 transition outline-none bg-white ${
                                emailError
                                    ? "border-red-500 focus:border-red-500"
                                    : "border-gray-300 focus:border-blue-500"
                            }`}
                            disabled={isSubmitting}
                        />
                    </div>
                    {emailError && (
                        <p className="mt-2 text-sm text-red-600">
                            {emailError}
                        </p>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {isSubmitting ? (
                        <span className="flex items-center justify-center gap-2">
                            <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                            Sending...
                        </span>
                    ) : (
                        "Send Verification Code"
                    )}
                </button>
            </form>

            <div className="mt-6 text-center">
                <Link
                    href="/signin"
                    className="text-sm text-gray-600 hover:text-gray-900 transition flex items-center justify-center gap-2"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Sign In
                </Link>
            </div>
        </>
    );

    // Render OTP step
    const renderOTPStep = () => (
        <>
            <div className="text-center mb-8">
                <div className="w-16 h-16 mx-auto rounded-full bg-blue-100 flex items-center justify-center mb-4">
                    <Shield className="w-8 h-8 text-blue-600" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                    Verify Your Email
                </h1>
                <p className="text-gray-600 text-sm">
                    Enter the 6-digit code sent to{" "}
                    <span className="font-medium text-gray-900">{email}</span>
                </p>
            </div>

            {/* Timer */}
            <div className="flex items-center justify-center gap-3 mb-6">
                <div
                    className={`flex items-center gap-2 px-4 py-2 rounded-full ${
                        isExpired
                            ? "bg-red-50 text-red-600"
                            : "bg-blue-50 text-blue-600"
                    }`}
                >
                    <Clock size={18} />
                    <span className="font-mono font-bold text-lg">
                        {formatTime(timeLeft)}
                    </span>
                </div>
                {isExpired && (
                    <span className="text-xs text-red-600 font-medium">
                        Expired!
                    </span>
                )}
            </div>

            {/* OTP Input */}
            <div className="mb-6">
                <OTPInput
                    key={otpResetKey}
                    onComplete={handleOTPComplete}
                    disabled={isVerifying || isResending || isExpired}
                />
            </div>

            {/* Error Message */}
            {otpError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-600 text-center">
                        {otpError}
                    </p>
                </div>
            )}

            {/* Resend OTP */}
            <div className="text-center mb-6">
                <button
                    onClick={handleResendOTP}
                    disabled={isResending || (!isExpired && timeLeft > 0)}
                    className={`text-sm flex items-center justify-center gap-2 mx-auto transition ${
                        isResending || (!isExpired && timeLeft > 0)
                            ? "text-gray-400 cursor-not-allowed"
                            : "text-blue-600 hover:text-blue-800 cursor-pointer"
                    }`}
                >
                    <RefreshCw
                        size={16}
                        className={isResending ? "animate-spin" : ""}
                    />
                    {isResending ? "Sending..." : "Resend OTP"}
                </button>
                {!isExpired && timeLeft > 0 && (
                    <p className="text-xs text-gray-400 mt-1">
                        Resend available after timer expires
                    </p>
                )}
            </div>

            {/* Back to email */}
            <div className="text-center border-t border-gray-200 pt-4">
                <button
                    onClick={() => {
                        setStep("email");
                        setOtpResetKey((key) => key + 1);
                        lastVerificationRef.current = "";
                        if (timerRef.current) {
                            clearInterval(timerRef.current);
                            timerRef.current = null;
                        }
                    }}
                    className="text-sm text-gray-600 hover:text-gray-900 transition flex items-center justify-center gap-2 mx-auto"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Email
                </button>
            </div>
        </>
    );

    // Render reset password step
    const renderResetStep = () => (
        <>
            <div className="text-center mb-8">
                <div className="w-16 h-16 mx-auto rounded-full bg-green-100 flex items-center justify-center mb-4">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                    Reset Password
                </h1>
                <p className="text-gray-600 text-sm">
                    Create a new password for your account
                </p>
            </div>

            <form onSubmit={handlePasswordReset}>
                {/* New Password */}
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        New Password
                    </label>
                    <div className="relative">
                        <input
                            type={showPassword ? "text" : "password"}
                            value={newPassword}
                            onChange={(e) => {
                                setNewPassword(e.target.value);
                                setPasswordError("");
                            }}
                            placeholder="Enter new password"
                            className={`w-full pl-4 pr-12 py-3 border-2 rounded-xl focus:ring-4 focus:ring-blue-100 transition outline-none bg-white ${
                                passwordError
                                    ? "border-red-500 focus:border-red-500"
                                    : "border-gray-300 focus:border-blue-500"
                            }`}
                            disabled={isResetting}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                            {showPassword ? (
                                <EyeOff size={20} />
                            ) : (
                                <Eye size={20} />
                            )}
                        </button>
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                        Must be at least 8 characters
                    </p>
                </div>

                {/* Confirm Password */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Confirm Password
                    </label>
                    <div className="relative">
                        <input
                            type={showConfirmPassword ? "text" : "password"}
                            value={confirmPassword}
                            onChange={(e) => {
                                setConfirmPassword(e.target.value);
                                setPasswordError("");
                            }}
                            placeholder="Confirm new password"
                            className={`w-full pl-4 pr-12 py-3 border-2 rounded-xl focus:ring-4 focus:ring-blue-100 transition outline-none bg-white ${
                                passwordError
                                    ? "border-red-500 focus:border-red-500"
                                    : "border-gray-300 focus:border-blue-500"
                            }`}
                            disabled={isResetting}
                        />
                        <button
                            type="button"
                            onClick={() =>
                                setShowConfirmPassword(!showConfirmPassword)
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                            {showConfirmPassword ? (
                                <EyeOff size={20} />
                            ) : (
                                <Eye size={20} />
                            )}
                        </button>
                    </div>
                </div>

                {/* Error Message */}
                {passwordError && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm text-red-600 text-center">
                            {passwordError}
                        </p>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={isResetting}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-green-700 hover:to-emerald-700 transition disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {isResetting ? (
                        <span className="flex items-center justify-center gap-2">
                            <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                            Resetting...
                        </span>
                    ) : (
                        "Reset Password"
                    )}
                </button>
            </form>

            {/* Back to sign in */}
            <div className="mt-6 text-center">
                <Link
                    href="/signin"
                    className="text-sm text-gray-600 hover:text-gray-900 transition flex items-center justify-center gap-2"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Sign In
                </Link>
            </div>
        </>
    );

    // Render success state
    if (isSuccess) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
                <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden p-8 text-center">
                    <div className="w-20 h-20 mx-auto rounded-full bg-green-100 flex items-center justify-center mb-5">
                        <CheckCircle className="text-green-600 w-12 h-12" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">
                        Password Reset Successful!
                    </h2>
                    <p className="text-gray-600 mb-6">
                        Your password has been reset successfully. Redirecting
                        to login...
                    </p>
                    <div className="flex justify-center">
                        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-6 sm:p-8">
                    <div className="flex items-center justify-between">
                        <Link
                            href="/"
                            className="text-white/90 text-xl font-bold"
                        >
                            PagePull
                        </Link>
                        <div className="flex items-center gap-2 text-white/80 text-sm">
                            <Shield size={16} />
                            <span>Secure</span>
                        </div>
                    </div>
                    {/* Step indicator */}
                    <div className="mt-4 flex items-center justify-center gap-2">
                        {["email", "otp", "reset"].map((s, index) => (
                            <React.Fragment key={s}>
                                <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                                        step === s
                                            ? "bg-white text-blue-600"
                                            : index <
                                                [
                                                    "email",
                                                    "otp",
                                                    "reset",
                                                ].indexOf(step)
                                              ? "bg-white/30 text-white"
                                              : "bg-white/20 text-white/60"
                                    }`}
                                >
                                    {index + 1}
                                </div>
                                {index < 2 && (
                                    <div
                                        className={`w-8 h-0.5 ${
                                            index <
                                            ["email", "otp", "reset"].indexOf(
                                                step,
                                            )
                                                ? "bg-white/50"
                                                : "bg-white/20"
                                        }`}
                                    />
                                )}
                            </React.Fragment>
                        ))}
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 sm:p-8">
                    {step === "email" && renderEmailStep()}
                    {step === "otp" && renderOTPStep()}
                    {step === "reset" && renderResetStep()}
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
