"use client";
import Image from "next/image";
import React, { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import Closed from "@/components/closed-page/closed";

const ChangePasswordPage = () => {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [assignedPassword, setAssignedPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Client-side validation
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      setIsLoading(false);
      return;
    }

    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters long");
      setIsLoading(false);
      return;
    }

    const ChangePasswordData = {
      newPassword,
      confirmPassword,
      assignedPassword,
      username,
    };

    try {
      const response = await axios.post(
        "/api/auth/change-password",
        ChangePasswordData
      );

      if (response.status === 200) {
        toast.success(response.data.message || "Password reset successful!");
        setNewPassword("");
        setConfirmPassword("");
        setAssignedPassword("");
        setUsername("");

        setTimeout(() => {
          router.push("/login");
        }, 2000);
      }
    } catch (error: unknown) {
      if (error && typeof error === "object" && "response" in error) {
        const axiosError = error as {
          response?: { data?: { error?: string }; status?: number };
        };
        if (axiosError.response?.data?.error) {
          toast.error(axiosError.response.data.error);
        } else if (axiosError.response?.status === 500) {
          toast.error("Server error. Please try again later.");
        } else {
          toast.error("An unexpected error occurred. Please try again.");
        }
      } else {
        toast.error("An unexpected error occurred. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const [closed] = useState(true);

  if (closed) {
    return (
      <Closed
        title="Change Password"
        message="The change password window for Inter IIT Tech Meet 14.0 has now closed. Thank you for your understanding and continued support."
      />
    );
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

      <div className="relative my-10 md:mt-5 z-10 w-full max-w-6xl mx-4 sm:mx-6 md:mx-8">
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
              <h1 className="text-3xl sm:text-xl md:text-2xl font-bold text-[#a0d4a1] mb-8 source-code-pro uppercase tracking-wider">
                CHANGE PASSWORD
              </h1>

              <form onSubmit={handleChangePassword} className="space-y-8">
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
                    disabled={isLoading}
                    maxLength={50}
                  />
                </div>
                <div>
                  <label className="block text-[#8bc88d] text-base mb-3 source-code-pro">
                    Assigned Password:
                  </label>
                  <input
                    type="text"
                    value={assignedPassword}
                    onChange={(e) => setAssignedPassword(e.target.value)}
                    placeholder="Enter Your Assigned Password"
                    className="w-full px-5 py-4 bg-[#002409] border border-[#00da39] rounded-xl text-[#a0d4a1] placeholder-[#6b9c6d] focus:border-[#00ff40] focus:outline-none focus:shadow-[0_0_10px_rgba(0,218,57,0.5)] transition-all duration-300 source-code-pro text-sm"
                    required
                    disabled={isLoading}
                    maxLength={50}
                  />
                </div>

                <div>
                  <label className="block text-[#8bc88d] text-base mb-3 source-code-pro">
                    New Password:
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter Your New Password"
                    className="w-full px-5 py-4 bg-[#002409] border border-[#00da39] rounded-xl text-[#a0d4a1] placeholder-[#6b9c6d] focus:border-[#00ff40] focus:outline-none focus:shadow-[0_0_10px_rgba(0,218,57,0.5)] transition-all duration-300 source-code-pro text-sm"
                    required
                    disabled={isLoading}
                    minLength={8}
                    maxLength={200}
                  />
                </div>

                <div>
                  <label className="block text-[#8bc88d] text-base mb-3 source-code-pro">
                    Confirm Password:
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm Your New Password"
                    className="w-full px-5 py-4 bg-[#002409] border border-[#00da39] rounded-xl text-[#a0d4a1] placeholder-[#6b9c6d] focus:border-[#00ff40] focus:outline-none focus:shadow-[0_0_10px_rgba(0,218,57,0.5)] transition-all duration-300 source-code-pro text-sm"
                    required
                    disabled={isLoading}
                    minLength={8}
                    maxLength={200}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="relative w-full px-4 py-3 font-bold text-black rounded-xl border-2 border-[#03b02e] overflow-hidden transition-all duration-300 ease-out group source-code-pro tracking-wider cursor-pointer bg-[#03b02e] hover:bg-[#03b02e] hover:text-black disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#03b02e]"
                >
                  <span className="relative z-10">
                    {isLoading ? "CHANGING PASSWORD..." : "CHANGE PASSWORD"}
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-[#04bb32] to-[#04c935] transform scale-x-0 origin-left transition-transform duration-300 ease-out group-hover:scale-x-100"></div>
                </button>
              </form>

              <Link
                className="text-[#9CC19D] mt-3 text-center transition-all duration-200 ease-linear hover:text-[#86a787]"
                href="/login"
              >
                Back to Login!
              </Link>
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
      </div>
    </div>
  );
};

export default ChangePasswordPage;
