"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import axios from "axios";
import React, { useState, useRef } from "react";
import { toast } from "sonner";
import { Menu } from "@headlessui/react";
import Image from "next/image";
import { useRouter } from "next/navigation";

const CATEGORIES: Record<string, string[]> = {
  "High Prep": [
    "Ebullient Securities",
    "LAT Aerospace",
    "Pathway",
    "Arista Networks",
  ],

  // Later we will change it with real data
  "Mid Prep": ["Eternal","Adobe","ISRO Geospatial","ISRO VLSI","Observe.AI"],
  "Low Prep": ["QTrino Labs", "Drona Aviation", "Game Connect (GDAI)"],
  "No Prep": ["GenuityIO", "Jilo Health"],
  //   "No Prep": ["NP1", "NP2", "NP3", "NP4"],
};

const CATEGORY_CODES: Record<string, string> = {
  "High Prep": "HP",
  "Mid Prep": "MP",
  "Low Prep": "LP",
  "No Prep": "NP",
};

function formatFileSize(fileSizeInBytes: number) {
  if (fileSizeInBytes < 1024) {
    return `${fileSizeInBytes} Bytes`;
  } else if (fileSizeInBytes < 1024 ** 2) {
    return `${(fileSizeInBytes / 1024).toFixed(2)} KB`;
  } else if (fileSizeInBytes < 1024 ** 3) {
    return `${(fileSizeInBytes / 1024 ** 2).toFixed(2)} MB`;
  } else {
    return `${(fileSizeInBytes / 1024 ** 3).toFixed(2)} GB`;
  }
}

// Examples:
//console.log(formatFileSize(500));           // "500 Bytes"
//console.log(formatFileSize(2048));          // "2.00 KB"
//console.log(formatFileSize(5_242_880));     // "5.00 MB"
//console.log(formatFileSize(10_737_418_240)); // "10.00 GB"


export default function SubmissionPage() {
  const [category, setCategory] = useState("");
  const [problem, setProblem] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadSpeed, setUploadSpeed] = useState(0);
  const [estimatedTime, setEstimatedTime] = useState(0);
  const cancelUploadRef = useRef(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const router = useRouter();

  const problems = category ? CATEGORIES[category] : [];

  const onFile = (f?: FileList | null) => {
    if (!f || f.length === 0) return;
    const selectedFile = f[0];

    // ZIP files only
    const validTypes = [
      "application/zip",
      "application/x-zip-compressed",
      "application/x-zip",
    ];

    if (
      !validTypes.includes(selectedFile.type) &&
      !selectedFile.name.endsWith(".zip")
    ) {
      toast.error("Please select a ZIP file only");
      return;
    }

    // max file size 100GB
    if (selectedFile.size > 100 * 1024 * 1024 * 1024) {
      toast.error("File size must be less than 100GB");
      return;
    }

    setFile(selectedFile);
  };

  const handleSubmit = async () => {
    if (!category || !problem || !file) {
      toast.error("Please fill all fields and select a file");
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    cancelUploadRef.current = false; // Reset cancel
    setUploadSpeed(0);
    setEstimatedTime(0);

    try {
      const categoryCode = CATEGORY_CODES[category] || category;

      // Initialize upload session
      const initResponse = await axios.post("/api/submission/init-upload", {
        category: categoryCode,
        problem: problem,
        fileSize: file.size,
        mimeType: "application/zip",
      });

      if (!initResponse.data.success) {
        throw new Error(
          initResponse.data.error || "Failed to initialize upload"
        );
      }

      const { uploadUrl, ps_id } = initResponse.data;

      if (!uploadUrl) {
        throw new Error("No upload session received");
      }

      // Step 2: Decrypt URL once
      const decryptResponse = await axios.post("/api/submission/decrypt-url", {
        encryptedUrl: uploadUrl,
      });

      if (!decryptResponse.data.success) {
        throw new Error("Failed to decrypt upload URL");
      }

      const googleDriveUrl = decryptResponse.data.url;

      // Step 3: Upload DIRECTLY to Google Drive
      const fileSize = file.size;
      const chunkSize = 64 * 1024 * 1024; // 64MB chunks
      let uploadedBytes = 0;
      const startTime = Date.now();
      let lastChunkTime = startTime;
      let lastChunkBytes = 0;

      // Don't show initial estimates - wait for real data
      setUploadSpeed(0);
      setEstimatedTime(0);

      while (uploadedBytes < fileSize) {
        if (cancelUploadRef.current) {
          setIsCancelling(false);
          setUploading(false);
          setUploadProgress(0);
          setUploadSpeed(0);
          setEstimatedTime(0);
          toast.success("Upload cancelled");
          return;
        }

        const endByte = Math.min(uploadedBytes + chunkSize, fileSize) - 1;
        const chunk = file.slice(uploadedBytes, endByte + 1);
        const contentRange = `bytes ${uploadedBytes}-${endByte}/${fileSize}`;

        let retryCount = 0;
        let chunkUploaded = false;

        while (!chunkUploaded) {
          if (cancelUploadRef.current) {
            // Just stop the upload - Google will clean up the session automatically
            setIsCancelling(false);
            setUploading(false);
            setUploadProgress(0);
            setUploadSpeed(0);
            setEstimatedTime(0);
            toast.success("Upload cancelled");
            return;
          }

          try {
            // Direct upload to Google Drive (NO Vercel proxy, NO limits!)
            const uploadResponse = await fetch(googleDriveUrl, {
              method: "PUT",
              headers: {
                "Content-Range": contentRange,
                "Content-Type": "application/octet-stream",
              },
              body: chunk,
            });

            if (
              uploadResponse.status !== 200 &&
              uploadResponse.status !== 201 &&
              uploadResponse.status !== 308
            ) {
              throw new Error(
                `Upload failed with status ${uploadResponse.status}`
              );
            }

            chunkUploaded = true;
            uploadedBytes = endByte + 1;
            retryCount = 0; // Reset retry count on success

            // Calculate instantaneous speed (current chunk only)
            const now = Date.now();
            const chunkTime = (now - lastChunkTime) / 1000; // seconds for this chunk
            const chunkBytes = uploadedBytes - lastChunkBytes;
            const instantSpeed = chunkBytes / chunkTime; // bytes per second

            // Update for next iteration
            lastChunkTime = now;
            lastChunkBytes = uploadedBytes;

            // Calculate estimated time based on instant speed
            const remainingBytes = fileSize - uploadedBytes;
            const estimated = remainingBytes / instantSpeed; // seconds

            setUploadSpeed(instantSpeed);
            setEstimatedTime(estimated);

            // Update progress
            const progress = Math.min(
              Math.round((uploadedBytes / fileSize) * 100),
              100
            );
            setUploadProgress(progress);

            // Check if upload is complete
            if (
              uploadResponse.status === 200 ||
              uploadResponse.status === 201
            ) {
              uploadedBytes = fileSize;
              break;
            }
          } catch (error) {
            retryCount++;

            // Calculate exponential backoff with max 30 seconds
            const delay = Math.min(Math.pow(2, retryCount) * 1000, 30000);

            console.warn(
              `Chunk upload failed (attempt ${retryCount}), retrying in ${
                delay / 1000
              }s...`
            );

            // Wait before retry (exponential backoff: 2s, 4s, 8s, 16s, 30s, 30s...)
            await new Promise((resolve) => setTimeout(resolve, delay));
          }
        }
      }
      const formattedfilesize = formatFileSize(file.size); 
      // Step 4: Save submission record to database
      await axios.post("/api/submission/save-submission", {
        ps_id,
        fileSize: formattedfilesize,
        psName: problem,
        fileName: file.name,
      });

      setTimeout(() => {
        toast.success("Submission successful! Your file has been uploaded.");
      }, 1000);
      sessionStorage.setItem("submissionCompleted", "true");
      router.push("/success");
    } catch (error) {
      console.error("Upload error:", error);

      let errorMessage = "Upload failed. Please try again.";

      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data?.error;
        if (apiError === "Already submitted") {
          errorMessage = "You Have Already Submitted For This PS";
        } else if (typeof apiError === "string") {
          errorMessage = apiError;
        } else if (error.message) {
          errorMessage = error.message;
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else if (
        typeof error === "object" &&
        error !== null &&
        "message" in error &&
        typeof (error as any).message === "string"
      ) {
        errorMessage = (error as any).message;
      } else if (typeof error === "string") {
        errorMessage = error;
      }

      toast.error(errorMessage);
    } finally {
      setUploading(false);
      setUploadProgress(0); // Reset progress bar on error/cancel
      cancelUploadRef.current = false; // Reset cancel flag
      setIsCancelling(false);
      setUploadSpeed(0);
      setEstimatedTime(0);
    }
  };

  return (
    <ProtectedRoute>
      {/* Cancelling Overlay Because Shivank Wants Sexy Website But No garuantee of Money */}
      {isCancelling && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-[#03110a] border-2 border-[#01DA39] rounded-2xl p-8 sm:p-12 text-center shadow-[0_0_30px_rgba(1,218,57,0.3)] animate-in zoom-in-95 duration-300">
            <div className="flex flex-col items-center gap-6">
              <div className="w-16 h-16 border-4 border-[#01DA39] border-t-transparent rounded-full animate-spin"></div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#01DA39] gothic uppercase tracking-wider">
                Cancelling Upload
              </h2>
              <p className="text-[#A2D7A0] text-base sm:text-lg">
                Please Wait...
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="min-h-screen pt-25 pb-10 flex items-center justify-center px-4 sm:px-6 md:px-8 lg:px-12 relative">
        <Image
          src="/Admin_registration_bg_1.svg"
          alt="Background"
          fill
          className="object-cover object-center z-0"
          priority
        />
        <div className="w-full max-w-6xl relative">
          <div
            className="relative rounded-[20px] p-6 sm:p-8 md:p-12 overflow-hidden"
            style={{
              background: "#14FFB414",
              backdropFilter: "blur(14px) saturate(100%)",
              WebkitBackdropFilter: "blur(14px) saturate(100%)",
              border: "1.5px solid #001400",
              borderRadius: 20,
            }}
          >
            <h1
              className="gothic text-4xl sm:text-5xl md:text-5xl lg:text-5xl font-bold text-center mb-10 sm:mb-8 uppercase"
              style={{
                color: "#00da3a",
                letterSpacing: "0.05em",
                zIndex: 2,
                position: "relative",
              }}
            >
              Submit Your Entries
            </h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8 z-2 relative">
              <div className="relative">
                <label className="sr-only">Problem Statement Category</label>
                <Menu as="div" className="relative w-full h-full text-left">
                  <Menu.Button
                    disabled={uploading}
                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg border text-sm sm:text-base flex items-center justify-between disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      borderColor: "#A2D7A0",
                      color: category ? "#A2D7A0" : "#A2D7A099",
                      background: "#03110a",
                    }}
                  >
                    <span className="truncate">
                      {category || "Problem Statement Category"}
                    </span>
                    <span className="text-[#A2D7A0] ml-2">▾</span>
                  </Menu.Button>

                  <Menu.Items
                    className="absolute z-50 mt-2 w-full rounded-lg border bg-[#03110a] shadow-lg max-h-60 overflow-auto focus:outline-none"
                    style={{
                      borderColor: "#A2D7A0",
                    }}
                  >
                    {Object.keys(CATEGORIES).map((k) => (
                      <Menu.Item key={k}>
                        {({ active }) => (
                          <button
                            type="button"
                            onClick={() => {
                              setCategory(k);
                              setProblem("");
                            }}
                            className={`w-full text-left px-3 sm:px-4 py-2.5 cursor-pointer transition-colors text-sm sm:text-base ${
                              active
                                ? "bg-[#01DA39]/20 text-[#01DA39]"
                                : "text-[#A2D7A0]"
                            }`}
                          >
                            {k}
                          </button>
                        )}
                      </Menu.Item>
                    ))}
                  </Menu.Items>
                </Menu>
              </div>

              <div className="relative">
                <label className="sr-only">Select Problem Statement</label>
                <Menu as="div" className="relative w-full h-full text-left">
                  <Menu.Button
                    disabled={!category || uploading}
                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg border text-sm sm:text-base flex items-center justify-between disabled:opacity-60 disabled:cursor-not-allowed"
                    style={{
                      borderColor: "#A2D7A0",
                      color: problem ? "#A2D7A0" : "#A2D7A099",
                      background: "#03110a",
                    }}
                  >
                    <span className="truncate">
                      {problem || "Select Problem Statement"}
                    </span>
                    <span className="text-[#A2D7A0] ml-2">▾</span>
                  </Menu.Button>

                  <Menu.Items
                    className="absolute z-50 mt-2 w-full rounded-lg border bg-[#03110a] shadow-lg max-h-60 overflow-auto focus:outline-none"
                    style={{
                      borderColor: "#A2D7A0",
                    }}
                  >
                    {problems.map((p) => (
                      <Menu.Item key={p}>
                        {({ active }) => (
                          <button
                            type="button"
                            onClick={() => setProblem(p)}
                            className={`w-full text-left px-3 sm:px-4 py-2.5 cursor-pointer transition-colors text-sm sm:text-base ${
                              active
                                ? "bg-[#01DA39]/20 text-[#01DA39]"
                                : "text-[#A2D7A0]"
                            }`}
                          >
                            {p}
                          </button>
                        )}
                      </Menu.Item>
                    ))}
                  </Menu.Items>
                </Menu>
              </div>
            </div>

            <div className="mb-6 sm:mb-8">
              <label
                htmlFor="dropzone-file"
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!uploading) setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  if (!uploading) onFile(e.dataTransfer.files);
                }}
                className="flex flex-col items-center justify-center w-full rounded-xl border-2 border-dashed transition-all cursor-pointer"
                style={{
                  borderColor: dragging ? "#01DA39" : "#A2D7A099",
                  background: dragging ? "#07140a66" : "#06120a66",
                  backdropFilter: "blur(8px)",
                  WebkitBackdropFilter: "blur(8px)",
                  boxShadow: dragging ? "0 0 20px #01DA3966" : "none",
                  minHeight: 256,
                  opacity: uploading ? 0.6 : 1,
                  pointerEvents: uploading ? "none" : "auto",
                }}
              >
                <div className="flex flex-col items-center justify-center w-full py-8 px-4">
                  {uploading ? (
                    <div className="flex flex-col items-center gap-6 w-full max-w-lg">
                      {file && (
                        <div
                          className="w-full max-w-lg rounded-xl p-6 space-y-4"
                          style={{
                            background: "rgba(1, 218, 57, 0.05)",
                            border: "1px solid rgba(1, 218, 57, 0.2)",
                            boxShadow: "inset 0 0 20px rgba(1, 218, 57, 0.05)",
                          }}
                        >
                          {/* Linear Progress Bar */}
                          <div className="relative">
                            {/* Percentage Display */}
                            <div className="flex justify-between items-center mb-2 flex-wrap gap-2">
                              <span className="text-lg sm:text-xl font-bold text-[#01DA39]">
                                {uploadProgress}%
                              </span>
                              {estimatedTime > 0 ? (
                                <span className="text-xs sm:text-sm text-[#A2D7A0]">
                                  ~{Math.floor(estimatedTime / 60)}m{" "}
                                  {Math.floor(estimatedTime % 60)}s left
                                </span>
                              ) : (
                                <span className="text-xs sm:text-sm text-[#A2D7A0]">
                                  Estimating...
                                </span>
                              )}
                            </div>

                            <div className="h-3 rounded-full overflow-hidden relative bg-[#01DA3919] progress-track-animated">
                              <div
                                className="h-full relative overflow-hidden bg-[#01DA39] shadow-[0_0_10px_#01DA39] transition-[width] duration-300 ease-out z-10"
                                style={{
                                  width: `${uploadProgress}%`,
                                }}
                              ></div>
                            </div>
                          </div>
                          <div className="w-full flex flex-col items-center justify-around md:flex-row gap-4 sm:gap-6 text-sm">
                            {/* Uploaded */}
                            <div className="flex flex-col justify-center sm:items-start text-left">
                              <div className="text-[10px] sm:text-xs uppercase tracking-wider mb-1 text-[#A2D7A0] opacity-70">
                                Uploaded
                              </div>
                              <div className="font-mono font-bold text-sm sm:text-base text-[#01DA39]">
                                {(
                                  (file.size * uploadProgress) /
                                  100 /
                                  1024 /
                                  1024
                                ).toFixed(1)}{" "}
                                MB
                              </div>
                            </div>

                            {/* Speed */}
                            <div className="flex flex-col justify-center items-center text-center">
                              <div className="text-[10px] sm:text-xs uppercase tracking-wider mb-1 text-[#A2D7A0] opacity-70">
                                Speed
                              </div>
                              <div className="font-mono font-bold text-sm sm:text-base text-[#01DA39]">
                                {uploadSpeed > 0
                                  ? `${(uploadSpeed / 1024 / 1024).toFixed(
                                      1
                                    )} MB/s`
                                  : "---"}
                              </div>
                            </div>

                            {/* Total Size */}
                            <div className="flex flex-col justify-center sm:items-end text-right">
                              <div className="text-[10px] sm:text-xs uppercase tracking-wider mb-1 text-[#A2D7A0] opacity-70">
                                Total Size
                              </div>
                              <div className="font-mono font-bold text-sm sm:text-base text-[#01DA39]">
                                {(file.size / 1024 / 1024).toFixed(1)} MB
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <>
                      <svg
                        className="mb-4 w-12 h-12 sm:w-16 sm:h-16"
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 20 16"
                      >
                        <path
                          stroke="#81bc78"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"
                        />
                      </svg>
                      <p
                        className="mb-2 text-sm sm:text-base text-center px-2"
                        style={{ color: "#A2D7A0" }}
                      >
                        {file ? (
                          <span className="font-semibold block">
                            <span className="inline-block max-w-[250px] sm:max-w-[400px] md:max-w-full truncate align-bottom">
                              Selected: {file.name}
                            </span>
                          </span>
                        ) : (
                          <span className="font-semibold">
                            Click to upload or drag and drop
                          </span>
                        )}
                      </p>
                      <p
                        className="text-xs sm:text-sm"
                        style={{ color: "#A2D7A0", opacity: 0.75 }}
                      >
                        ZIP only (MAX. 100GB)
                      </p>
                    </>
                  )}
                </div>
                <input
                  id="dropzone-file"
                  type="file"
                  accept=".zip,application/zip,application/x-zip-compressed"
                  className="hidden"
                  onChange={(e) => onFile(e.target.files)}
                  disabled={uploading}
                />
              </label>
            </div>

            {/* Submit and Cancel Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 w-full">
              <button
                onClick={handleSubmit}
                disabled={!problem || !file || uploading}
                className={`${
                  uploading ? "flex-1" : "w-full"
                } font-sans py-3 sm:py-3 rounded-lg font-semibold text-base sm:text-2xl text-[#000000] hover:bg-[#01DA39] bg-[#01b928] transition`}
                style={{
                  boxShadow: "0 0 2px #01DA39, 0 2px 1px #01DA39",
                  textShadow: "0 0 10px #01DA39",
                  opacity: !problem || !file || uploading ? 0.5 : 1,
                  cursor:
                    !problem || !file || uploading ? "not-allowed" : "pointer",
                }}
              >
                {uploading ? "UPLOADING TO SERVER..." : "SUBMIT"}
              </button>

              {/* Cancel button */}
              {uploading && (
                <button
                  onClick={() => {
                    setIsCancelling(true);
                    cancelUploadRef.current = true;
                  }}
                  disabled={isCancelling}
                  className="source-code-pro px-6 sm:px-8 py-3 sm:py-4 border cursor-pointer border-red-700 text-red-600 rounded-lg text-base sm:text-lg hover:text-white hover:bg-red-700 font-normal transition-all duration-300 ease-out relative overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed sm:w-auto w-full"
                  style={{
                    flexShrink: 0, // ensures it doesn't expand
                    alignSelf: "center",
                  }}
                >
                  {isCancelling ? "Cancelling..." : "Cancel"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
