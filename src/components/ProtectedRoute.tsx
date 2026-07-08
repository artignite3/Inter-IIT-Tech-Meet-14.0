"use client";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, ReactNode } from "react";

interface ProtectedRouteProps {
  children: ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    } else if (!isLoading && isAuthenticated) {
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center relative overflow-hidden">
        {/* Background with subtle animation */}
        <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black"></div>

        {/* Animated loading content */}
        <div className="relative z-10 flex flex-col items-center justify-center space-y-8">
          {/* Logo/Icon */}
          <div className="relative">
            <div className="w-20 h-20 border-4 border-[#01DA39]/30 rounded-full"></div>
            <div className="absolute inset-0 w-20 h-20 border-4 border-transparent border-t-[#01DA39] rounded-full animate-spin"></div>
          </div>

          {/* Loading text */}
          <div className="text-center">
            <h2 className="text-2xl font-semibold text-[#01DA39] mb-2 gothic-font">
              Loading
            </h2>
            <p className="text-gray-400 text-sm animate-pulse">
              Verifying authentication...
            </p>
          </div>

          {/* Glowing effect */}
          <div className="absolute inset-0 bg-[#01DA39]/5 rounded-full blur-3xl animate-pulse"></div>
        </div>

        {/* Subtle background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-[#01DA39] rounded-full animate-ping"></div>
          <div className="absolute top-3/4 right-1/4 w-1 h-1 bg-[#01DA39] rounded-full animate-ping delay-1000"></div>
          <div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 bg-[#01DA39] rounded-full animate-ping delay-500"></div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="text-[#01DA39] text-lg mb-4">
            Redirecting to login...
          </div>
          <div className="w-8 h-8 border-2 border-[#01DA39]/30 border-t-[#01DA39] rounded-full animate-spin mx-auto"></div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
