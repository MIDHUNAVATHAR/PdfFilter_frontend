// components/OTPVerification.tsx
"use client";

import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthService } from "@/services/auth.service";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Shield, Clock, RefreshCw, CheckCircle } from "lucide-react";

interface OTPInputProps {
    length?: number;
    onComplete: (otp: string) => void;
}

const OTPInput: React.FC<OTPInputProps> = ({ length = 6, onComplete }) => {
    const [otp, setOtp] = useState<string[]>(new Array(length).fill(""));
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    const handleChange = (index: number, value: string) => {
        if (!/^\d*$/.test(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value.slice(-1);
        setOtp(newOtp);

        // Move to next input if value is entered
        if (value && index < length - 1) {
            inputRefs.current[index + 1]?.focus();
        }

        // Check if all fields are filled
        const filled = newOtp.every((digit) => digit !== "");
        if (filled) {
            onComplete(newOtp.join(""));
        }
    };

    const handleKeyDown = (
        index: number,
        e: React.KeyboardEvent<HTMLInputElement>,
    ) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData("text").slice(0, length);
        if (!/^\d+$/.test(pastedData)) return;

        const newOtp = [...otp];
        for (let i = 0; i < Math.min(pastedData.length, length); i++) {
            newOtp[i] = pastedData[i];
        }
        setOtp(newOtp);

        // Focus on the next empty field or last field
        const nextIndex = Math.min(pastedData.length, length - 1);
        inputRefs.current[nextIndex]?.focus();

        // Check if all fields are filled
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
                />
            ))}
        </div>
    );
};

const OTPVerification = () => {
    const router = useRouter();
    const searchParams = useSearchParams();

    const email =
        searchParams.get("email") || localStorage.getItem("signupEmail") || "";
    const [timeLeft, setTimeLeft] = useState(300); // 5 minutes in seconds
    const [isExpired, setIsExpired] = useState(false);
    const [isVerified, setIsVerified] = useState(false);
    const [error, setError] = useState("");
    const [isResending, setIsResending] = useState(false);

    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // Format time as MM:SS
    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    };

    // Handle timer - runs only once on mount
    useEffect(() => {
        // Clear any existing timer
        if (timerRef.current) {
            clearInterval(timerRef.current);
        }

        // Start the timer
        timerRef.current = setInterval(() => {
            setTimeLeft((prevTime) => {
                if (prevTime <= 1) {
                    setIsExpired(true);
                    setError("OTP has expired. Please request a new one.");
                    clearInterval(timerRef.current!);
                    return 0;
                }
                return prevTime - 1;
            });
        }, 1000);

        // Cleanup on unmount
        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
        };
    }, []); // Empty dependency array - runs once on mount

    // Handle OTP completion
    const handleOTPComplete = (otpValue: string) => {
        setError("");
        // Auto-verify when all digits are entered
        if (otpValue.length === 6) {
            handleVerify(otpValue);
        }
    };

    // Handle verification
    const handleVerify = async (otpValue: string) => {
        if (isExpired) {
            setError("OTP has expired.");
            return;
        }

        if (otpValue.length !== 6) {
            setError("Enter all 6 digits.");
            return;
        }

        try {
            setError("");

            await AuthService.verifyOtp({
                email,
                otp: otpValue,
            });

            setIsVerified(true);

            // Clear timer on success
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }

            setTimeout(() => {
                router.push("/get-started");
            }, 2500);
        } catch (error: unknown) {
            let message = "Invalid OTP. Please try again.";

            if (axios.isAxiosError(error)) {
                message = error.response?.data?.message ?? message;
            } else if (error instanceof Error) {
                message = error.message;
            }
            setError(message);
        }
    };

    // Handle resend OTP
    const handleResendOTP = async () => {
        if (isResending) return;

        setIsResending(true);
        setError("");
        setIsExpired(false);
        setTimeLeft(300);

        // Clear existing timer
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }

        try {
            // Call actual API to resend OTP
            await AuthService.resendOtp({ email });

            // Reset timer
            setTimeLeft(300);
            setIsExpired(false);
            setError("");

            // Start timer again
            timerRef.current = setInterval(() => {
                setTimeLeft((prevTime) => {
                    if (prevTime <= 1) {
                        setIsExpired(true);
                        setError("OTP has expired. Please request a new one.");
                        clearInterval(timerRef.current!);
                        return 0;
                    }
                    return prevTime - 1;
                });
            }, 1000);
        } catch {
            setError("Failed to resend OTP. Please try again.");
        } finally {
            setIsResending(false);
        }
    };

    // Handle resend with enter key
    const handleResendKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleResendOTP();
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
                {/* Header with gradient */}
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
                </div>

                {/* Content */}
                <div className="p-6 sm:p-8">
                    {/* Success State */}
                    {isVerified ? (
                        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                            <div className="bg-white rounded-2xl p-8 w-[90%] max-w-md text-center shadow-2xl animate-in zoom-in duration-300">
                                <div className="w-20 h-20 mx-auto rounded-full bg-green-100 flex items-center justify-center mb-5">
                                    <CheckCircle className="text-green-600 w-12 h-12" />
                                </div>

                                <h2 className="text-2xl font-bold mb-2">
                                    Verification Successful
                                </h2>

                                <p className="text-gray-600 mb-6">
                                    Your email has been verified successfully.
                                </p>

                                <div className="flex justify-center">
                                    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                                </div>

                                <p className="mt-4 text-sm text-gray-500">
                                    Redirecting...
                                </p>
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Header Text */}
                            <div className="text-center mb-8">
                                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                                    Verify your account
                                </h1>
                                <p className="text-gray-600 text-sm">
                                    Enter the 6-digit code sent to your email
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
                                <OTPInput onComplete={handleOTPComplete} />
                            </div>

                            {/* Error Message */}
                            {error && (
                                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                    <p className="text-sm text-red-600 text-center">
                                        {error}
                                    </p>
                                </div>
                            )}

                            {/* Resend OTP */}
                            <div className="text-center mb-6">
                                <button
                                    onClick={handleResendOTP}
                                    onKeyDown={handleResendKeyDown}
                                    disabled={
                                        isResending ||
                                        (!isExpired && timeLeft > 0)
                                    }
                                    className={`text-sm flex items-center justify-center gap-2 mx-auto transition ${
                                        isResending ||
                                        (!isExpired && timeLeft > 0)
                                            ? "text-gray-400 cursor-not-allowed"
                                            : "text-blue-600 hover:text-blue-800 cursor-pointer"
                                    }`}
                                >
                                    <RefreshCw
                                        size={16}
                                        className={
                                            isResending ? "animate-spin" : ""
                                        }
                                    />
                                    {isResending ? "Sending..." : "Resend OTP"}
                                </button>
                                {!isExpired && timeLeft > 0 && (
                                    <p className="text-xs text-gray-400 mt-1">
                                        Resend available after timer expires
                                    </p>
                                )}
                            </div>

                            {/* Back to Sign In */}
                            <div className="text-center border-t border-gray-200 pt-4">
                                <Link
                                    href="/signin"
                                    className="text-sm text-gray-600 hover:text-gray-900 transition"
                                >
                                    ← Back to Sign In
                                </Link>
                            </div>

                            {/* Security note */}
                            <div className="mt-6 text-center">
                                <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
                                    <Shield size={14} />
                                    <span>End-to-end encrypted</span>
                                    <span className="w-px h-3 bg-gray-300"></span>
                                    <span>Expires in 5 minutes</span>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default OTPVerification;
