// components/SignUpForm.tsx
"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { AuthService } from "@/services/auth.service";
import React, { useState } from "react";
import Link from "next/link";
import {
    Eye,
    EyeOff,
    Mail,
    Lock,
    User,
    ArrowRight,
    CheckCircle,
} from "lucide-react";

interface SignUpFormData {
    fullName: string;
    email: string;
    password: string;
}

const SignUpForm = () => {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState<SignUpFormData>({
        fullName: "",
        email: "",
        password: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    React.useEffect(() => {
        const checkAuth = async () => {
            try {
                await AuthService.verify();
                router.push("/get-started");
            } catch {
                // Stay on signup page if not authenticated
            }
        };
        checkAuth();
    }, [router]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [id]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        setLoading(true);
        setError("");

        try {
            const response = await AuthService.signup({
                fullName: formData.fullName,
                email: formData.email,
                password: formData.password,
            });

            console.log(response.data);

            router.push(`/verify-otp?email=${formData.email}`);
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) {
                setError(
                    err.response?.data?.message ??
                        "Something went wrong. Please try again.",
                );
            } else {
                setError("Something went wrong. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
            <div className="w-full max-w-6xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
                {/* Left Side - Sign Up Form */}
                <div className="w-full md:w-1/2 p-8 md:p-12 lg:p-16">
                    {/* Logo */}
                    <div className="mb-8">
                        <Link
                            href="/"
                            className="text-2xl font-bold text-gray-900"
                        >
                            PagePull
                        </Link>
                    </div>

                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">
                            Create an account
                        </h1>
                        <p className="text-gray-600">
                            Start extracting pages instantly. Free forever.
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Full Name Field */}
                        <div>
                            <label
                                htmlFor="fullName"
                                className="block text-sm font-medium text-gray-700 mb-2"
                            >
                                Full Name
                            </label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    id="fullName"
                                    type="text"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    placeholder="John Doe"
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none"
                                    required
                                />
                            </div>
                        </div>

                        {/* Email Field */}
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-sm font-medium text-gray-700 mb-2"
                            >
                                Email
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    id="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="name@example.com"
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none"
                                    required
                                />
                            </div>
                        </div>

                        {/* Password Field */}
                        <div>
                            <label
                                htmlFor="password"
                                className="block text-sm font-medium text-gray-700 mb-2"
                            >
                                Password
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Create a strong password"
                                    className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none"
                                    required
                                    minLength={8}
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                                >
                                    {showPassword ? (
                                        <EyeOff size={20} />
                                    ) : (
                                        <Eye size={20} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="rounded-lg bg-red-100 border border-red-300 text-red-700 px-4 py-3 text-sm">
                                {error}
                            </div>
                        )}

                        {/* Create Account Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition shadow-md hover:shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? "Creating Account..." : "Create Account"}
                            {!loading && <ArrowRight size={20} />}
                        </button>

                        {/* Sign In Link */}
                        <p className="text-center text-sm text-gray-600">
                            Already have an account?{" "}
                            <Link
                                href="/signin"
                                className="text-blue-600 hover:text-blue-800 font-medium transition"
                            >
                                Sign in
                            </Link>
                        </p>
                    </form>

                    {/* Footer */}
                    <p className="mt-8 text-xs text-gray-400 text-center">
                        Made with Replit
                    </p>
                </div>

                {/* Right Side - Features/Branding */}
                <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 p-8 md:p-12 lg:p-16 flex-col justify-between">
                    {/* Decorative elements */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-2xl"></div>

                    <div className="relative z-10">
                        {/* Small logo on right side */}
                        <div className="text-white/80 text-sm font-medium mb-12">
                            PagePull
                        </div>

                        {/* Main message */}
                        <div className="space-y-6">
                            <h2 className="text-3xl font-bold text-white leading-tight">
                                Stop fighting with bloated
                                <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-yellow-400">
                                    software.
                                </span>
                            </h2>

                            {/* Feature List */}
                            <div className="space-y-4 mt-8">
                                <div className="flex items-start gap-3">
                                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="text-white font-medium">
                                            100% browser-based processing
                                        </p>
                                        <p className="text-white/60 text-sm">
                                            No installation required
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="text-white font-medium">
                                            No slow server uploads
                                        </p>
                                        <p className="text-white/60 text-sm">
                                            Everything happens in your browser
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="text-white font-medium">
                                            Maintain original PDF quality
                                        </p>
                                        <p className="text-white/60 text-sm">
                                            Lossless extraction every time
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="text-white font-medium">
                                            Free forever for core features
                                        </p>
                                        <p className="text-white/60 text-sm">
                                            No credit card required
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bottom decorative text */}
                    <div className="relative z-10 mt-12">
                        <div className="flex items-center gap-2 text-white/40 text-sm">
                            <span className="w-8 h-px bg-white/30"></span>
                            <span>Join 10,000+ happy users</span>
                            <span className="w-8 h-px bg-white/30"></span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SignUpForm;
