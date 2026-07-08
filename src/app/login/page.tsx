"use client";
import Image from "next/image";
import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const LoginPage = () => {
  const { login, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/contingent-portal");
    }
  }, [isAuthenticated, isLoading, router]);

  const handleLogin = async (e: React.FormEvent) => {
    setLoginLoading(true);
    e.preventDefault();

    if (!username.trim() || !password.trim()) {
      toast.error("Please enter both username and password");
      setLoginLoading(false);
      return;
    }

    try {
      await login(username, password);
      toast.success("Login successful! Redirecting...");
      // Clear form
      setUsername("");
      setPassword("");
    } catch (error: unknown) {
      console.error("Login error:", error);

      if (error && typeof error === "object" && "response" in error) {
        const axiosError = error as {
          response?: { data?: { error?: string }; status?: number };
        };
        if (axiosError.response?.data?.error) {
          toast.error(axiosError.response.data.error);
        } else if (axiosError.response?.status === 401) {
          toast.error("Invalid username or password");
        } else if (axiosError.response?.status === 500) {
          toast.error("Server error. Please try again later.");
        } else {
          toast.error("An unexpected error occurred. Please try again.");
        }
      } else {
        toast.error("An unexpected error occurred. Please try again.");
      }
    }finally{
      setLoginLoading(false);
    }
  };

  // Show loading if checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-[#01DA39] text-xl">Loading...</div>
      </div>
    );
  }

  // Don't render login form if already authenticated
  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen w-full flex justify-center items-center relative overflow-hidden pt-16 sm:pt-20">
      <div className="absolute inset-0 -z-20">
        <Image
          src="/login_bg.svg"
          alt="Login Background"
          fill
          className="object-cover opacity-40 sm:opacity-70 lg:opacity-100"
          priority
        />
      </div>

      <div className="relative mt-10 md:mt-5 z-10 w-full max-w-6xl mx-4 sm:mx-6 md:mx-8">
        <div className="relative backdrop-blur-sm border-2 border-[#00da39]/60 rounded-3xl shadow-[0_0_40px_rgba(0,218,57,0.3)] overflow-hidden">
          <div className="absolute inset-0 -z-10">
            <Image
              src="/login_frame.svg"
              alt="Login Frame"
              fill
              className="object-cover"
              priority
            />
          </div>

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8 p-18 sm:p-10 md:p-22 items-center">
            <div className="flex flex-col justify-center">
              <h1 className="text-3xl sm:text-xl md:text-2xl font-bold text-[#a0d4a1] mb-12 source-code-pro uppercase tracking-wider">
                LOGIN
              </h1>

              <form onSubmit={handleLogin} className="space-y-8">
                <div>
                  <label className="block text-[#8bc88d] text-base mb-3 source-code-pro">
                    Username:
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter Your Username"
                    className="w-full px-5 py-4 bg-[#002409] border border-[#00da39] rounded-xl text-[#a0d4a1] placeholder-[#6b9c6d] focus:border-[#00ff40] focus:outline-none focus:shadow-[0_0_10px_rgba(0,218,57,0.5)] transition-all duration-300 source-code-pro text-sm"
                    required
                    disabled={isLoading||loginLoading}
                  />
                </div>
                <div>
                  <label className="block text-[#8bc88d] text-base mb-3 source-code-pro">
                    Password:
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter Your Password"
                    className="w-full px-5 py-4 bg-[#002409] border border-[#00da39] rounded-xl text-[#a0d4a1] placeholder-[#6b9c6d] focus:border-[#00ff40] focus:outline-none focus:shadow-[0_0_10px_rgba(0,218,57,0.5)] transition-all duration-300 source-code-pro text-sm"
                    required
                    disabled={isLoading||loginLoading}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading||loginLoading}
                  className="relative w-full px-4 py-3 font-bold text-black rounded-xl border-2 border-[#00da39] overflow-hidden transition-all duration-300 ease-out group source-code-pro tracking-wider cursor-pointer bg-[#03b02e] hover:bg-[#03b02e] hover:text-black disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#03b02e]"
                >
                  <span className="relative z-10">
                    {isLoading || loginLoading ? "LOGGING IN..." : "LOGIN"}
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-[#04be33] to-[#05d439] transform scale-x-0 origin-left transition-transform duration-300 ease-out group-hover:scale-x-100"></div>
                </button>
              </form>

              {/* <Link
                className="text-[#9CC19D] mt-3 text-center transition-all duration-200 ease-linear hover:text-[#86a787]"
                href="/change-password"
              >
                Change Password?
              </Link> */}
            </div>

            <div className="hidden md:flex justify-center">
              <div
                className="w-px h-97 rounded"
                style={{
                  background:
                    "linear-gradient(to bottom, rgba(0,0,0,0.2), #00da39, rgba(0,0,0,0.2))",
                }}
              ></div>
            </div>

            <div className="flex items-center justify-center">
              <div className="w-62 h-62 sm:w-70 sm:h-70 md:w-96 md:h-96 relative">
                <Image
                  src="/logo.svg"
                  alt="IIT Logo"
                  fill
                  className="object-contain opacity-40"
                  priority
                />
              </div>
            </div>
          </div>
        </div>

        <div className="my-12 text-justify px-4">
          <p className="text-[#9CC19D] text-sm md:text-lg  leading-relaxed source-code-pro opacity-90 italic">
            *This portal is restricted to admins of each participating IIT.
            Please log in using your assigned
            credentials to manage your team&apos;s details and registrations.
          </p>
          <p className="text-[#9CC19D] text-sm md:text-lg mt-6 leading-relaxed source-code-pro opacity-90 italic">
            If you&apos;re a participant and wish to register or submit
            information, kindly contact your respective
            Contingent Leader for further assistance.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
