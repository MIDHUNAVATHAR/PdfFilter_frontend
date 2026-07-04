"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthService } from "@/services/auth.service";
import Landing from "./landing/landing";

export default function Home() {
    const router = useRouter();

    useEffect(() => {
        const checkAuth = async () => {
            try {
                await AuthService.verify();
                router.push("/get-started");
            } catch {
                // Silent catch: user remains on the landing page if not authenticated
            }
        };
        checkAuth();
    }, [router]);

    return <Landing />;
}
