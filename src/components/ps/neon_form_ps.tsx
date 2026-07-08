"use client";

import type * as React from "react";
import { useState, forwardRef, useImperativeHandle } from "react";
import { Menu } from "@headlessui/react";
import imageCompression from 'browser-image-compression';

function Field({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={`relative ${className}`}>{children}</div>;
}

function TextInput({
  id,
  placeholder,
  type = "text",
  value,
  onChange,
}: {
  id: string;
  placeholder: string;
  type?: React.HTMLInputTypeAttribute;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <>
      <label htmlFor={id} className="sr-only">
        {placeholder}
      </label>
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="h-12 w-full rounded-md border border-[rgba(196,196,196,0.5)] bg-transparent px-4 text-foreground placeholder:text-white
                   focus:outline-none focus:ring-2 focus:ring-[#01DA39] focus:border-[#01DA39]"
      />
    </>
  );
}

function SelectInput({
  placeholder,
  options,
  value,
  onChange,
}: {
  id: string;
  placeholder: string;
  options: { value: string; label: string }[];
  value?: string;
  onChange?: (value: string) => void;
}) {
  const selectedLabel =
    options.find((opt) => opt.value === value)?.label || placeholder;

  return (
    <Menu as="div" className="relative w-full h-full text-left">
      <Menu.Button
        className="w-full h-12 border border-[rgba(196,196,196,0.5)] rounded-md flex items-center justify-between px-4 text-left
                                focus:outline-none focus-visible:ring-2 focus-visible:ring-[#01DA39] focus-visible:border-[#01DA39]"
      >
        <span
          className={`truncate ${
            value ? "text-foreground" : "text-muted-foreground/70"
          }`}
        >
          {selectedLabel}
        </span>
        <span className="text-[#01DA39] text-xs ml-2">Select</span>
      </Menu.Button>

      <Menu.Items className="absolute z-50 mt-2 w-full rounded-md border border-[#c4c4c4] bg-[#1a1a1a] shadow-lg max-h-60 overflow-auto focus:outline-none">
        {options.map((option) => (
          <Menu.Item key={option.value}>
            {({ active }) => (
              <button
                type="button"
                onClick={() => onChange?.(option.value)}
                className={`w-full text-left px-4 py-2 cursor-pointer transition-colors ${
                  active ? "bg-[#01DA39]/20 text-[#01DA39]" : "text-foreground"
                }`}
              >
                {option.label}
              </button>
            )}
          </Menu.Item>
        ))}
      </Menu.Items>
    </Menu>
  );
}

function FileInput({
  id,
  placeholder,
  buttonLabel = "Choose File",
  onChange,
}: {
  id: string;
  placeholder: string;
  buttonLabel?: string;
  onChange?: (file: File | null) => void;
}) {
  const [fileName, setFileName] = useState("");

  const handleFileChange = async(e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setFileName("");
      onChange?.(null);
      return;
    }
    setFileName(file.name);

    if (!file.type.startsWith("image/")) {
      onChange?.(file);
      return;
    }

    const options = {
      maxSizeMB: 1,          // Size in MB
      maxWidthOrHeight: 1920,  // Resize image
      useWebWorker: true,    // Use a web worker for better performance
    };
    try {
      const compressedFile = await imageCompression(file, options);
      onChange?.(compressedFile);
    } catch (error) {
      console.error("Image compression error:", error);
      onChange?.(file);
    }
    onChange?.(file);
  };

  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">
        {placeholder}
      </label>
      <div
        className="h-12 w-full rounded-md border border-[rgba(196,196,196,0.5)] bg-transparent pl-4 pr-24 sm:pr-28 text-foreground
                      flex items-center"
      >
        <span className="truncate text-sm text-muted-foreground/70">
          {fileName || placeholder}
        </span>
      </div>
      <div className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2">
        <div className="rounded-md bg-[#01DA39] px-3 py-1.5 text-xs font-medium text-black">
          {buttonLabel}
        </div>
      </div>
      <input
        id={id}
        type="file"
        onChange={handleFileChange}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </div>
  );
}

export interface TeamFormData {
  firstName: string;
  lastName: string;
  collegeEmail: string;
  discordUserName: string;
  age: string;
  discordId: string;
  tshirtSize: string;
  phoneNumber: string;
  foodPreference: string;
  idCard: File | null;
  photo: File | null;
}

export interface NeonFormRef {
  getData: () => TeamFormData;
  resetForm: () => void;
}

export interface NeonFormProps {
  head: string;
}

export const NeonForm = forwardRef<NeonFormRef, NeonFormProps>(
  ({ head }, ref) => {
    const [formData, setFormData] = useState<TeamFormData>({
      firstName: "",
      lastName: "",
      collegeEmail: "",
      discordUserName: "",
      age: "",
      discordId: "",
      tshirtSize: "",
      phoneNumber: "",
      foodPreference: "",
      idCard: null,
      photo: null,
    });

    const handleInputChange = (field: keyof TeamFormData, value: string) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleFileChange = (field: "idCard" | "photo", file: File | null) => {
      setFormData((prev) => ({ ...prev, [field]: file }));
    };

    useImperativeHandle(ref, () => ({
      getData: () => formData,
      resetForm: () => {
        setFormData({
          firstName: "",
          lastName: "",
          collegeEmail: "",
          discordUserName: "",
          age: "",
          discordId: "",
          tshirtSize: "",
          phoneNumber: "",
          foodPreference: "",
          idCard: null,
          photo: null,
        });
      },
    }));

    return (
      <div
        className="relative mx-auto w-full max-w-2xl rounded-3xl border border-[#c4c4c4] bg-transparent
                 shadow-[0_0_60px_0_rgba(0,0,0,0.35)] mb-10
                 px-4 py-8 sm:px-8 md:py-14" // Responsive padding
      >
        <h2 className="gothic text-2xl sm:text-3xl md:text-4xl font-semibold text-[#01DA39] mb-8 text-center">
          {head}
        </h2>
        <div
          className="absolute inset-0 rounded-3xl pointer-events-none"
          style={{
            background: `
            radial-gradient(circle at top left, rgba(196, 196, 196, 0.15) 0%, transparent 12%),
            radial-gradient(circle at top right, rgba(196, 196, 196, 0.15) 0%, transparent 12%),
            radial-gradient(circle at bottom left, rgba(196, 196, 196, 0.15) 0%, transparent 12%),
            radial-gradient(circle at bottom right, rgba(196, 196, 196, 0.15) 0%, transparent 12%),
            linear-gradient(to right, rgba(196, 196, 196, 0.2) 0%, transparent 8%, transparent 92%, rgba(196, 196, 196, 0.2) 100%),
            linear-gradient(to bottom, rgba(196, 196, 196, 0.5) 0%, transparent 10%, transparent 90%, rgba(3, 1, 1, 0.5) 100%)
          `,
          }}
        />
        <form
          onSubmit={(e) => e.preventDefault()}
          className="grid grid-cols-1 gap-4 md:grid-cols-2 z-10" // Unified gap for consistency
        >
          <Field>
            <TextInput
              id="first_name"
              placeholder="First Name"
              value={formData.firstName}
              onChange={(e) => handleInputChange("firstName", e.target.value)}
            />
          </Field>
          <Field>
            <TextInput
              id="last_name"
              placeholder="Last Name"
              value={formData.lastName}
              onChange={(e) => handleInputChange("lastName", e.target.value)}
            />
          </Field>

          <Field className="md:col-span-2">
            <TextInput
              id="email"
              type="email"
              placeholder="College Email Id"
              value={formData.collegeEmail}
              onChange={(e) =>
                handleInputChange("collegeEmail", e.target.value)
              }
            />
          </Field>
          <Field>
            <TextInput
              id="discord_username"
              type="text"
              placeholder="Discord Username"
              value={formData.discordUserName}
              onChange={(e) => handleInputChange("discordUserName", e.target.value)}
            />
          </Field>
          <Field>
            <TextInput
              id="age"
              type="number"
              placeholder="Age"
              value={formData.age}
              onChange={(e) => handleInputChange("age", e.target.value)}
            />
          </Field>
          <Field>
            <TextInput
              id="discord"
              placeholder="Discord ID"
              value={formData.discordId}
              onChange={(e) => handleInputChange("discordId", e.target.value)}
            />
          </Field>
          <Field>
            <SelectInput
              id="tshirt"
              placeholder="T-shirt Size"
              value={formData.tshirtSize}
              onChange={(value: string) =>
                handleInputChange("tshirtSize", value)
              }
              options={[
                { value: "S", label: "S" },
                { value: "M", label: "M" },
                { value: "L", label: "L" },
                { value: "XL", label: "XL" },
                { value: "XXL", label: "XXL" },
              ]}
            />
          </Field>

          <Field>
            <TextInput
              id="phone"
              type="tel"
              placeholder="Phone Number"
              value={formData.phoneNumber}
              onChange={(e) => handleInputChange("phoneNumber", e.target.value)}
            />
          </Field>
          <Field>
            <SelectInput
              id="food"
              placeholder="Food Preference"
              value={formData.foodPreference}
              onChange={(value: string) =>
                handleInputChange("foodPreference", value)
              }
              options={[
                { value: "VEG", label: "Vegetarian" },
                { value: "NON_VEG", label: "Non-Vegetarian" },
                { value: "JAIN", label: "Jain" },
              ]}
            />
          </Field>

          <Field>
            <FileInput
              id="idcard"
              placeholder="ID Card"
              onChange={(file) => handleFileChange("idCard", file)}
            />
          </Field>
          <Field>
            <FileInput
              id="photo"
              placeholder="Photo"
              onChange={(file) => handleFileChange("photo", file)}
            />
          </Field>
        </form>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-3xl"
          style={{
            boxShadow: "inset 0 0 80px rgba(0,0,0,0.55)",
          }}
        />
      </div>
    );
  }
);
NeonForm.displayName = "NeonForm";

export default function NeonFormDemo() {
  return (
    <main className="min-h-dvh w-full bg-background px-4 py-10 md:py-16">
      <div className="mx-auto max-w-3xl">
        <NeonForm head="MEMBER 1" />
      </div>
    </main>
  );
}
