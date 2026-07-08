"use client";
import { useAuth } from "@/contexts/AuthContext";
import { set } from "date-fns";
import { useRouter } from "next/navigation";
import { useEffect, ReactNode, useState } from "react";
import { toast } from "sonner";

interface ProtectedRouteProps {
  children: ReactNode;
}

export const RoleProtection = ({ children }: ProtectedRouteProps) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    if (isLoading) return;

    if (!isAuthenticated) {
      toast.error("You must log in to access this page.");
      router.replace("/login");
      return;
    }

    if (user?.role !== "admin") {
      toast.error("You are not authorized to access this page.");
      router.replace("/");
    }
    setLoading(false);
  }, [isAuthenticated, isLoading, user, router]);

  if (isLoading || loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black"></div>
        <div className="relative z-10 flex flex-col items-center justify-center space-y-8">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-[#01DA39]/30 rounded-full"></div>
            <div className="absolute inset-0 w-20 h-20 border-4 border-transparent border-t-[#01DA39] rounded-full animate-spin"></div>
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-semibold text-[#01DA39] mb-2 gothic-font">
              Loading
            </h2>
            <p className="text-gray-400 text-sm animate-pulse">
              Verifying authentication...
            </p>
          </div>
          <div className="absolute inset-0 bg-[#01DA39]/5 rounded-full blur-3xl animate-pulse"></div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
