"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, User } from "lucide-react";
import { AuthService } from "@/services/auth.service";

import GetStarted from "./components/GetStarted";
import { useEffect } from "react";

const GetStartedPage = () => {
    const router = useRouter();

    useEffect(() => {
    const verifyUser = async () => {
        try {
            await AuthService.verify();
        } catch {
            router.replace("/signin");
        }
    };

    verifyUser();
}, [router]);


    const handleLogout = async () => {
        await AuthService.logout();
        router.push("/signin");
    };

    return (
        <main className="min-h-screen bg-gray-50 text-gray-900">
            <header className="border-b border-gray-200 bg-white">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <Link href="/" className="text-2xl font-bold">
                        Pdf Extractor
                    </Link>

                    <div className="group relative py-2">
                        <button
                            type="button"
                            className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow-sm transition hover:border-gray-300 hover:text-gray-950"
                            aria-label="User menu"
                        >
                            <User size={20} />
                        </button>

                        <div className="invisible absolute right-0 top-12 w-40 pt-2 opacity-0 transition group-hover:visible group-hover:opacity-100">
                            <div className="rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium text-gray-700 transition hover:bg-gray-100 hover:text-gray-950"
                                >
                                    <LogOut size={16} />
                                    Logout
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <div className="min-h-[calc(100vh-4rem)]">
                <GetStarted />
            </div>
        </main>
    );
};

export default GetStartedPage;
