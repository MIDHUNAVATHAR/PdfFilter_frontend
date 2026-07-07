"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { AuthService } from "@/services/auth.service";

const SignInForm = () => {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    React.useEffect(() => {
        const checkAuth = async () => {
            try {
                await AuthService.verify();
                router.push("/get-started");
            } catch {
                
                // Stay on signin page if not authenticated
            }
        };
        checkAuth();
    }, [router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        try {
           const res = await AuthService.login({
                email,
                password,
                remember_me: rememberMe,
            });
            console.log("login response :",res)
            setTimeout(()=>{
            router.push("/get-started");

            },50000)
        } catch {
            setError("Invalid email or password");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
            <div className="w-full max-w-6xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
                {/* Left Side - Sign In Form */}
                <div className="w-full md:w-1/2 p-8 md:p-12 lg:p-16">
                    {/* Logo */}
                    <div className="mb-8">
                        <Link
                            href="/"
                            className="text-2xl font-bold text-gray-900"
                        >
                            Pdf Extractor
                        </Link>
                    </div>

                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">
                            Sign into your account
                        </h1>
                        <p className="text-gray-600">
                            Enter your email and password to access your
                        </p>
                        <p className="text-gray-600 font-medium">
                            Precision extraction.
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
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
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="name@example.com"
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none"
                                    required
                                />
                            </div>
                        </div>

                        {/* Password Field */}
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label
                                    htmlFor="password"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Password
                                </label>
                                <Link
                                    href="/forgot-password"
                                    className="text-sm text-blue-600 hover:text-blue-800 transition"
                                >
                                    Forgot password?
                                </Link>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    placeholder="Enter your password"
                                    className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none"
                                    required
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

                        {/* Remember Me */}
                        <div className="flex items-center">
                            <input
                                id="remember-me"
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) =>
                                    setRememberMe(e.target.checked)
                                }
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <label
                                htmlFor="remember-me"
                                className="ml-2 text-sm text-gray-600"
                            >
                                Remember me
                            </label>
                        </div>

                        {error && (
                            <p className="text-sm text-red-600">{error}</p>
                        )}

                        {/* Sign In Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                        >
                            {isLoading ? "Signing In..." : "Sign In"}
                            <ArrowRight size={20} />
                        </button>

                        {/* Sign Up Link */}
                        <p className="text-center text-sm text-gray-600">
                            Don&apos;t have an account?{" "}
                            <Link
                                href="/signup"
                                className="text-blue-600 hover:text-blue-800 font-medium transition"
                            >
                                Sign up
                            </Link>
                        </p>
                    </form>

                    {/* Footer */}
                    <p className="mt-8 text-xs text-gray-400 text-center">
                        Build for free
                    </p>
                </div>

                {/* Right Side - Testimonial/Branding */}
                <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 p-8 md:p-12 lg:p-16 flex-col justify-between">
                    {/* Decorative elements */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-2xl"></div>

                    <div className="relative z-10">
                        {/* Small logo on right side */}
                        <div className="text-white/80 text-sm font-medium mb-12">
                            Pdf Extractor
                        </div>

                        {/* Testimonial */}
                        <div className="space-y-6">
                            <div className="text-6xl text-white/20 leading-none mb-4">
                                &quot;
                            </div>
                            <blockquote className="text-white text-2xl lg:text-3xl font-light leading-relaxed">
                                PagePull changed how our firm handles document
                                discovery. It&apos;s fast, focused, and flawlessly
                                precise.
                            </blockquote>
                            <div className="flex items-center gap-4 mt-6">
                                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                                    SJ
                                </div>
                                <div>
                                    <p className="text-white font-semibold">
                                        Sarah Jenkins
                                    </p>
                                    <p className="text-white/70 text-sm">
                                        Managing Partner, LegalTech
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bottom decorative text */}
                    <div className="relative z-10 mt-12">
                        <div className="flex items-center gap-2 text-white/40 text-sm">
                            <span className="w-8 h-px bg-white/30"></span>
                            <span>Secure · Fast · Reliable</span>
                            <span className="w-8 h-px bg-white/30"></span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SignInForm;
