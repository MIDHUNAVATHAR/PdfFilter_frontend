// app/verify-otp/page.tsx
import { Suspense } from "react";
import OTPVerification from "./components/OtpVerification";

export default function OTPPage() {
    return (
        <Suspense>
            <OTPVerification />
        </Suspense>
    );
}
