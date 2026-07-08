"use client";
import React, { useRef, useState } from "react";
import Image from "next/image";
import {
  NeonForm,
  type NeonFormRef,
  type AdminFormData,
} from "@/components/neon_form";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import axios from "axios";
import { toast } from "sonner";
import Closed from "@/components/closed-page/closed";

const Admin = () => {
  const form1Ref = useRef<NeonFormRef>(null);
  const form2Ref = useRef<NeonFormRef>(null);
  const form3Ref = useRef<NeonFormRef>(null);
  const form4Ref = useRef<NeonFormRef>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [closed] = useState(true);
  
  if (closed) {
    return (
      <Closed 
        title="Registrations" 
        message="Admin registration for Inter IIT Tech Meet 14.0 has officially concluded. We sincerely appreciate your interest and support for the event."
      />
    );
  }

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // Get data from all forms that have been filled
      const allFormsData: AdminFormData[] = [
        form1Ref.current?.getData(),
        form2Ref.current?.getData(),
        form3Ref.current?.getData(),
        form4Ref.current?.getData(),
      ].filter((data): data is AdminFormData => {
        // Only include forms that have at least firstName filled
        return data !== undefined && data.firstName.trim() !== "";
      });

      // Validate that at least one admin is registered
      if (allFormsData.length === 0) {
        toast.error("Please fill at least one admin registration form.");
        return;
      }

      // Validate all required fields for each admin
      for (let i = 0; i < allFormsData.length; i++) {
        const admin = allFormsData[i];

        // Basic required field validation
        if (
          !admin.firstName.trim() ||
          !admin.lastName.trim() ||
          !admin.phoneNumber.trim() ||
          !admin.collegeEmail.trim() ||
          !admin.discordUser.trim() ||
          !admin.discordId.trim() ||
          !admin.tshirtSize ||
          !admin.foodPreference ||
          !admin.designation ||
          !admin.photo ||
          !admin.idCard
        ) {
          toast.error(
            `Please fill all required fields for Admin ${
              i + 1
            }, including T-shirt size, food preference, designation, photo and ID card.`
          );
          return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(admin.collegeEmail.trim())) {
          toast.error(`Please enter a valid email address for Admin ${i + 1}.`);
          return;
        }

        // Phone number validation (basic)
        const phoneRegex = /^\+?[\d\s\-\(\)]{10,15}$/;
        if (!phoneRegex.test(admin.phoneNumber.trim())) {
          toast.error(`Please enter a valid phone number for Admin ${i + 1}.`);
          return;
        }

        // Age validation if provided
        if (
          admin.age.trim() &&
          (isNaN(Number(admin.age)) ||
            Number(admin.age) < 16 ||
            Number(admin.age) > 100)
        ) {
          toast.error(`Please enter a valid age (16-100) for Admin ${i + 1}.`);
          return;
        }

        // T-shirt size validation
        const validTshirtSizes = ["S", "M", "L", "XL", "XXL"];
        if (!validTshirtSizes.includes(admin.tshirtSize)) {
          toast.error(`Please select a valid T-shirt size for Admin ${i + 1}.`);
          return;
        }

        // Food preference validation
        const validFoodPrefs = ["VEG", "NON_VEG", "JAIN"];
        if (!validFoodPrefs.includes(admin.foodPreference)) {
          toast.error(
            `Please select a valid food preference for Admin ${i + 1}.`
          );
          return;
        }

        // Designation validation
        const validDesignations = ["CL", "DCL", "SEC"];
        if (!validDesignations.includes(admin.designation)) {
          toast.error(`Please select a valid designation for Admin ${i + 1}.`);
          return;
        }

        // File size validation (10MB as per backend)
        const maxFileSize = 10 * 1024 * 1024; // 10MB
        if (admin.photo && admin.photo.size > maxFileSize) {
          toast.error(`Photo file for Admin ${i + 1} must be less than 10MB.`);
          return;
        }
        if (admin.idCard && admin.idCard.size > maxFileSize) {
          toast.error(
            `ID Card file for Admin ${i + 1} must be less than 10MB.`
          );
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
        if (admin.photo && !allowedImageTypes.includes(admin.photo.type)) {
          toast.error(
            `Photo for Admin ${
              i + 1
            } must be a valid image file (JPEG, PNG, GIF, WebP).`
          );
          return;
        }
        if (admin.idCard && !allowedImageTypes.includes(admin.idCard.type)) {
          toast.error(
            `ID Card for Admin ${
              i + 1
            } must be a valid image file (JPEG, PNG, GIF, WebP).`
          );
          return;
        }
      }

      // Create FormData according to backend expectations
      const formData = new FormData();

      // Add admins data as JSON string
      const adminsData = allFormsData.map((admin) => ({
        firstName: admin.firstName.trim(),
        lastName: admin.lastName.trim(),
        phoneNumber: admin.phoneNumber.trim(),
        collegeEmail: admin.collegeEmail.trim(),
        age: admin.age.trim() ? Number(admin.age.trim()) : undefined, // Convert to number if provided
        discordUser: admin.discordUser.trim(),
        discordId: admin.discordId.trim(),
        tshirtSize: admin.tshirtSize, // Required field
        foodPreference: admin.foodPreference, // Required field
        designation: admin.designation, // Required field
      }));

      formData.append("adminsData", JSON.stringify(adminsData));

      // Add photos (in order)
      allFormsData.forEach((admin, index) => {
        if (admin.photo) {
          formData.append("photo", admin.photo);
        }
      });

      // Add ID cards (in order)
      allFormsData.forEach((admin, index) => {
        if (admin.idCard) {
          formData.append("idCard", admin.idCard);
        }
      });
      
      // Check if any valid data was added before submitting
      if (formData.entries().next().done) {
          toast.error("Please fill out at least one complete form.");
          return;
      }

      const response = await axios.post(
        "/api/registeration/cl_register",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.status === 201) {
        toast.success(
          `Registration Successful! ${response.data.registrationsCount} Admin(s) Registered.`
        );

        // Reset all forms
        form1Ref.current?.resetForm();
        form2Ref.current?.resetForm();
        form3Ref.current?.resetForm();
        form4Ref.current?.resetForm();
      }
    } catch (error: any) {
      console.error("Error submitting forms:", error);

      if (error.response?.data?.error) {
        toast.error(error.response.data.error);
      } else if (error.response?.status === 409) {
        toast.error("You have already registered.");
      } else if (error.response?.status === 401) {
        toast.error("Please login to register.");
      } else if(error.response?.status === 410) {
        toast.error("Registration is closed.");
      } else {
        toast.error("Failed to submit form. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen relative overflow-x-hidden bg-[#000000] text-white">
        {/* Background Images Container */}
        <div className="absolute top-0 left-0 w-full h-full z-0">
          <Image
            src="/Admin_registration_bg_1.svg"
            alt="Abstract green glowing lines background"
            layout="fill"
            objectFit="cover"
            quality={100}
          />
        </div>

        {/* Content Container */}
        <div className="relative z-10 flex flex-col items-center justify-center w-full px-4 sm:px-6 lg:px-8">
          <div className="w-full max-w-7xl mx-auto">
            {/* Responsive Header */}
            <h1
              className="gothic-font font-semibold text-center text-4xl sm:text-5xl md:text-6xl lg:text-7xl 
                           text-[#01DA39] drop-shadow-[0_0_15px_rgba(1,218,57,0.7)] 
                           pt-24 pb-8 sm:pt-28 sm:pb-12 md:pt-32 md:pb-16"
            >
              ADMIN REGISTRATION
            </h1>

            {/* Responsive Form Grid */}
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-8 xl:gap-12">
              <NeonForm ref={form1Ref} head="ADMIN 1" />
              <NeonForm ref={form2Ref} head="ADMIN 2" />
              <NeonForm ref={form3Ref} head="ADMIN 3" />
              <NeonForm ref={form4Ref} head="ADMIN 4" />
            </div>

            {/* Responsive Submit Button Area */}
            <div className="w-full flex justify-center items-center py-12">
              <button
                className="bg-[#01DA39] text-black font-semibold rounded-md text-lg sm:text-xl 
                           py-3 w-full max-w-xs sm:w-auto sm:px-20
                           transition-transform transform hover:scale-105 hover:shadow-lg hover:shadow-[#01da39]/50
                           disabled:bg-gray-500 disabled:cursor-not-allowed"
                disabled={isSubmitting}
                onClick={handleSubmit}
              >
                {isSubmitting ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default Admin;