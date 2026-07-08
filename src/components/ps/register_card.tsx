"use client";
import React, { useState } from "react";
import Image from "next/image";
import { Info } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { formatInTimeZone } from 'date-fns-tz';

interface RegisterCardProps {
  domain: string;
  name: string;
  companyLogo: string;
  document: string;
  registered: boolean;
  deadline: string;
  level: string;
  id: string;
  members: number;
}

const RegisterCard: React.FC<RegisterCardProps> = ({
  domain,
  name,
  companyLogo,
  document,
  registered,
  deadline,
  level,
  id,
  members,
}) => {
  const [loading, setLoading] = useState(false);
  const [isRegistered, setIsRegistered] = useState(registered);
  const router = useRouter();
  const isoTimestamp = deadline;
  const formattedDate = formatInTimeZone(
  isoTimestamp,
  'UTC', 
  'dd/MM/yyyy h:mm aaaa' 
);  
  const handleRegister = async () => {
    setLoading(true);
    try {
      router.push(`/ps-registrations/register/${id}?name=${name}&members=${members}&level=${level}`);
    } catch (error) {
      toast.error("Error registering for the problem set. Please try again.");
      console.error("Registration error:", error);
      return;
    } finally {
      setLoading(false);
    }
  };
  return (
    <div
      className="w-full max-w-sm sm:max-w-md md:max-w-lg 
                 flex flex-col justify-between rounded-2xl relative overflow-hidden 
                 bg-white/5 backdrop-blur-xl border border-white/10 
                 before:absolute before:inset-0 before:rounded-2xl 
                 before:p-[1px] before:bg-gradient-to-b before:from-white/20 
                 before:via-transparent before:to-transparent before:-z-10 
                 mx-auto transition-transform duration-300 select-none"
    >

      {/* Logo Section */}
      <div className="w-full h-40 sm:h-48 md:h-56 overflow-hidden bg-black/10 relative">
        <Image
          src={companyLogo}
          alt="Company Logo"
          fill
          className="object-cover w-full h-full shadow-inner shadow-black/40"
          priority
        />
      </div>

      {/* Domain Tag */}
      <div className="w-full flex items-start px-3 sm:px-5 mb-2 mt-2">
        <span
          className="border bg-[#002409]/70 border-[#0ECF3A] source-code-pro 
                     py-1 px-2 sm:py-1.5 sm:px-3 rounded-md backdrop-blur-sm"
        >
          <p className="text-[#A2D7A0] opacity-55 text-xs sm:text-sm">
            {domain}
          </p>
        </span>
      </div>

      {/* Name + Deadline + Button */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center w-full px-3 sm:px-5 pb-4 sm:pb-6 gap-3 sm:gap-4">
        <div className="flex flex-col flex-1">
          <h3 className="text-[#9CC19D] font-bold text-base sm:text-lg md:text-xl gothic text-left">
            {name}
          </h3>
          <p className="text-[#9CC19D]/40 font-light text-xs sm:text-sm mt-1 source-code-pro text-left">
            Registration Deadline: <br />
            {formattedDate} IST 
          </p>
        </div>

        <button
          className="flex gap-2 items-center cursor-pointer bg-[#01DA39]/90 
                     py-1.5 px-3 sm:py-2 sm:px-4 md:py-2.5 md:px-5 rounded-md 
                     shadow-[0_0_8px_rgba(1,218,57,0.4)] hover:bg-[#01DA39] 
                     transition-all duration-300 hover:shadow-[0_0_15px_rgba(1,218,57,0.6)]
                     active:scale-95 flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
          disabled={isRegistered || loading}
          onClick={() => handleRegister()}
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <>
              <span className="text-black font-semibold text-xs sm:text-sm md:text-base source-code-pro">
                {isRegistered ? "REGISTERED" : "REGISTER"}
              </span>
              <Image
                src="/ps/arrow.svg"
                alt="View PDF"
                width={12}
                height={12}
                className="w-3 h-3 sm:w-3.5 sm:h-3.5"
              />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default RegisterCard;
