"use client";
import React, { useMemo, useRef, useState, useEffect } from "react";
import { useParams, useSearchParams } from "next/navigation";
import {
  NeonForm,
  type NeonFormRef,
  type TeamFormData,
} from "@/components/ps/neon_form_ps";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Image from "next/image";
import { toast } from "sonner";
import axios from "axios";
import { upload } from "@vercel/blob/client";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import GlobalNotFound from "@/app/global-not-found";
import Closed from "@/components/closed-page/closed";

interface MemberPayload extends Omit<TeamFormData, "photo" | "idCard"> {
  photoUrl: string;
  idCardUrl: string;
}

function page() {
  const params = useParams();
  const ps_id = params?.ps_id as string;
  const searchParams = useSearchParams();
  const ps_level = searchParams?.get("level") as string;
  const name = searchParams?.get("name");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const membersCount = useMemo(() => {
    return parseInt(searchParams?.get("members") || "0", 10);
  }, [searchParams]);
  const { user } = useAuth();
  const formRefArray = useRef<NeonFormRef[]>([]);
  const router = useRouter();
  const closedLevels = ["high_prep", "mid_prep"];

  if (!ps_id) {
    return <GlobalNotFound />;
  }

  if (closedLevels.includes(ps_level)) {
    return (
      <Closed
        title="Registrations"
        message="The registration window for this PS is closed. Thank you for your enthusiasm and support for Inter IIT Tech Meet 14.0."
      />
    );
  }

  useEffect(() => {
    if (!ps_id) {
      toast.error("Problem Set ID is missing in the URL.");
      return;
    }
  }, [ps_id]);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const alloted_id = user?.username?.slice(-2);

    if (!alloted_id) {
      toast.error("Could not verify your Team ID. Please log in again.");
      setIsSubmitting(false);
      return;
    }
    try {
      const allFormsData: TeamFormData[] = formRefArray.current
        .map((ref) => ref?.getData())
        .filter((data): data is TeamFormData => {
          return data !== undefined && data.firstName.trim() !== "";
        });

      if (allFormsData.length === 0) {
        toast.error("Please fill at least one member registration form.");
        setIsSubmitting(false);
        return;
      }

      for (let i = 0; i < allFormsData.length; i++) {
        const member = allFormsData[i];
        if (
          !member.firstName.trim() ||
          !member.lastName.trim() ||
          !member.phoneNumber.trim() ||
          !member.collegeEmail.trim() ||
          !member.discordId.trim() ||
          !member.tshirtSize ||
          !member.foodPreference ||
          !member.discordUserName ||
          !member.age
        ) {
          toast.error(`Please fill all required fields for Member ${i + 1}.`);
          setIsSubmitting(false);
          return;
        }

        if (!member.photo || !member.idCard) {
          toast.error(`Photo and ID Card are required for Member ${i + 1}.`);
          setIsSubmitting(false);
          return;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(member.collegeEmail.trim())) {
          toast.error(
            `Please enter a valid email address for Member ${i + 1}.`
          );
          setIsSubmitting(false);
          return;
        }
        const phoneRegex = /^\+?[\d\s\-\(\)]{10,15}$/;
        if (!phoneRegex.test(member.phoneNumber.trim())) {
          toast.error(`Please enter a valid phone number for Member ${i + 1}.`);
          return;
        }
        const validTshirtSizes = ["S", "M", "L", "XL", "XXL"];
        if (!validTshirtSizes.includes(member.tshirtSize)) {
          toast.error(
            `Please select a valid T-shirt size for Member ${i + 1}.`
          );
          setIsSubmitting(false);
          return;
        }

        // Food preference validation
        const validFoodPrefs = ["VEG", "NON_VEG", "JAIN"];
        if (!validFoodPrefs.includes(member.foodPreference)) {
          toast.error(
            `Please select a valid food preference for Member ${i + 1}.`
          );
          return;
        }
        const maxFileSize = 1.5 * 1024 * 1024; // 1.5MB
        if (member.photo && member.photo.size > maxFileSize) {
          toast.error(
            `Photo file for Member ${i + 1} must be less than 1.5MB.`
          );
          setIsSubmitting(false);
          return;
        }
        if (member.idCard && member.idCard.size > maxFileSize) {
          toast.error(
            `ID Card file for Member ${i + 1} must be less than 1.5MB.`
          );
          setIsSubmitting(false);
          return;
        }

        // File type validation for images
        const allowedImageTypes = [
          "image/jpeg",
          "image/jpg",
          "image/png",
          "image/gif",
          "image/webp",
        ];
        if (member.photo && !allowedImageTypes.includes(member.photo.type)) {
          toast.error(
            `Photo for Member ${
              i + 1
            } must be a valid image file (JPEG, PNG, GIF, WebP).`
          );
          return;
        }
        if (member.idCard && !allowedImageTypes.includes(member.idCard.type)) {
          toast.error(
            `ID Card for Member ${
              i + 1
            } must be a valid image file (JPEG, PNG, GIF, WebP).`
          );
          setIsSubmitting(false);
          return;
        }
      }
      const membersPayload: MemberPayload[] = [];
      const uploadToast = toast.loading(
        `Uploading files for ${allFormsData.length} member(s)... Please wait.`
      );
      for (let i = 0; i < allFormsData.length; i++) {
        const member = allFormsData[i];

        if (!member.photo || !member.idCard) continue;

        const clientPayload = JSON.stringify({
          ps_name: name,
          alloted_id: alloted_id,
        });

        toast.loading(`Uploading Photo for Member ${i + 1}...`, {
          id: uploadToast,
        });

        const photoBlob = await upload(member.photo.name, member.photo, {
          access: "public",
          handleUploadUrl: "/api/upload",
          clientPayload: clientPayload,
        });

        toast.loading(`Uploading ID Card for Member ${i + 1}...`, {
          id: uploadToast,
        });
        const idCardBlob = await upload(member.idCard.name, member.idCard, {
          access: "public",
          handleUploadUrl: "/api/upload",
          clientPayload: clientPayload,
        });

        membersPayload.push({
          firstName: member.firstName.trim(),
          lastName: member.lastName.trim(),
          phoneNumber: member.phoneNumber.trim(),
          collegeEmail: member.collegeEmail.trim(),
          discordId: member.discordId.trim(),
          tshirtSize: member.tshirtSize,
          foodPreference: member.foodPreference,
          discordUserName: member.discordUserName.trim(),
          age: member.age,
          photoUrl: photoBlob.url,
          idCardUrl: idCardBlob.url,
        });
      }

      toast.success("All files uploaded! Submitting registration...", {
        id: uploadToast,
      });

      const finalPayload = {
        membersData: membersPayload,
        name: name as string,
        ps_id: ps_id,
      };

      const response = await axios.post(
        "/api/ps/ps_registration",
        finalPayload,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 201) {
        setTimeout(() => {
          toast.success(
            `Registration Successful! ${response.data.registrationsCount} Member(s) Registered.`
          );
        }, 1000);

        // Reset all forms
        formRefArray.current.forEach((ref) => ref?.resetForm());

        sessionStorage.setItem("registrationCompleted", "true");
        router.push("/registration_successful");
      }
    } catch (error: any) {
      console.error("Error submitting forms:", error);

      if (error.response?.data?.error) {
        toast.error(error.response.data.error);
      } else if (error.response?.status === 409) {
        toast.error("You have already registered.");
      } else if (error.response?.status === 401) {
        toast.error("Please login to register.");
      } else {
        toast.error("Failed to submit form. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (
    name === "Engineers' Conclave" &&
    ps_id === "b1b0d692-9ddd-40dd-8bb3-ed5bf42cea5c"
  ) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen max-h-fit relative overflow-x-hidden bg-[#000000] text-white">
          {/* Background Images Container */}
          <div className="absolute top-0 left-0 h-full w-full z-0">
            <Image
              src="/Admin_registration_bg_1.svg"
              alt="Abstract green glowing lines background"
              fill={true}
              style={{ objectFit: "cover" }}
              quality={100}
              priority
            />
          </div>
          <div className="relative z-10 flex flex-col items-center justify-center w-full px-4 sm:px-6 lg:px-8">
            <div className="w-full max-w-7xl mx-auto">
              <h1 className="text-5xl z-10 sm:text-6xl md:text-7xl font-bold text-[#01DA39] text-center gothic uppercase my-25">
                Registration for {name}
              </h1>
              <h2 className="text-center text-5xl sm:text-6xl md:text-7xl font-extrabold text-[#01DA39] gothic uppercase mt-20 mb-4 tracking-wider drop-shadow-[0_0_15px_#01DA39]">
                Team 1
              </h2>
              <div className="mx-auto w-40 h-2 bg-[#01DA39] rounded-full mb-14 shadow-[0_0_20px_#01DA39]"></div>

              <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-8 xl:gap-12">
                {[...Array(2)].map((_, index) => (
                  <NeonForm
                    key={index}
                    ref={(el: NeonFormRef | null) => {
                      if (el) {
                        formRefArray.current[index] = el;
                      }
                    }}
                    head={`MEMBER ${index + 1}`}
                  />
                ))}
              </div>
              <h2 className="text-center text-5xl sm:text-6xl md:text-7xl font-extrabold text-[#01DA39] gothic uppercase mt-20 mb-4 tracking-wider drop-shadow-[0_0_15px_#01DA39]">
                Team 2
              </h2>
              <div className="mx-auto w-40 h-2 bg-[#01DA39] rounded-full mb-14 shadow-[0_0_20px_#01DA39]"></div>
              <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-8 xl:gap-12">
                {[...Array(2)].map((_, index) => (
                  <NeonForm
                    key={index}
                    ref={(el: NeonFormRef | null) => {
                      if (el) {
                        formRefArray.current[index + 2] = el;
                      }
                    }}
                    head={`MEMBER ${index + 1}`}
                  />
                ))}
              </div>
              <div className="w-full flex flex-col justify-center items-center py-12">
                <button
                  className="relative flex items-center justify-center rounded-md bg-[#01DA39] py-3 px-8 sm:px-20 text-lg sm:text-xl font-semibold text-black
             transition-all duration-300 ease-in-out
             hover:scale-105 hover:shadow-lg hover:shadow-[#01da39]/50
             active:scale-100 active:brightness-90
             focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#01da39] disabled:scale-100 disabled:bg-gray-600 disabled:shadow-none disabled:cursor-not-allowed"
                  disabled={isSubmitting}
                  onClick={handleSubmit}
                >
                  {isSubmitting ? (
                    <div className="flex items-center gap-3">
                      {/* Spinner SVG */}
                      <svg
                        className="h-6 w-6 animate-spin text-black"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      <span>Submitting...</span>
                    </div>
                  ) : (
                    "Submit"
                  )}
                </button>
                {isSubmitting && (
                  <p className="mt-3 text-sm text-gray-400">
                    This might take a minute...
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen max-h-fit relative overflow-x-hidden bg-[#000000] text-white">
        {/* Background Images Container */}
        <div className="absolute top-0 left-0 h-full w-full z-0">
          <Image
            src="/Admin_registration_bg_1.svg"
            alt="Abstract green glowing lines background"
            fill={true}
            style={{ objectFit: "cover" }}
            quality={100}
            priority
          />
        </div>
        <div className="relative z-10 flex flex-col items-center justify-center w-full px-4 sm:px-6 lg:px-8">
          <div className="w-full max-w-7xl mx-auto">
            <h1 className="text-5xl z-10 sm:text-6xl md:text-7xl font-bold text-[#01DA39] text-center gothic uppercase my-25">
              Registration for {name}
            </h1>
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-8 xl:gap-12">
              {[...Array(membersCount)].map((_, index) => (
                <NeonForm
                  key={index}
                  ref={(el: NeonFormRef | null) => {
                    if (el) {
                      formRefArray.current[index] = el;
                    }
                  }}
                  head={`MEMBER ${index + 1}`}
                />
              ))}
            </div>
            <div className="w-full flex flex-col justify-center items-center py-12">
              <button
                className="relative flex items-center justify-center rounded-md bg-[#01DA39] py-3 px-8 sm:px-20 text-lg sm:text-xl font-semibold text-black
             transition-all duration-300 ease-in-out
             hover:scale-105 hover:shadow-lg hover:shadow-[#01da39]/50
             active:scale-100 active:brightness-90
             focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#01da39] disabled:scale-100 disabled:bg-gray-600 disabled:shadow-none disabled:cursor-not-allowed"
                disabled={isSubmitting}
                onClick={handleSubmit}
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-3">
                    {/* Spinner SVG */}
                    <svg
                      className="h-6 w-6 animate-spin text-black"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    <span>Submitting...</span>
                  </div>
                ) : (
                  "Submit"
                )}
              </button>
              {isSubmitting && (
                <p className="mt-3 text-sm text-gray-400">
                  This might take a minute...
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}

export default page;
