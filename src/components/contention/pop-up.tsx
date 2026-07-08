"use client";

import { X } from "lucide-react";
import { useState, useEffect } from "react";
import axios from "axios";
import { PageData } from "@/app/contention/[psID]/page";
import { toast } from "sonner";
import { ContentionStateUpdateData} from "@/types/socket";
import { set } from "date-fns";

interface AddContentionModalProps {
  isOpen: boolean;
  onClose: () => void;
  ps_id: string;
  pageData: PageData;
  contentionData: ContentionStateUpdateData | null;
  setContentionCount: (count: number) => void;
  setPageData: (data: PageData) => void;
  timerEndTime: number | null;
  presentingTeamId: string | null;
}

export default function AddContentionModal({
  isOpen,
  onClose,
  ps_id,
  pageData,
  contentionData,
  setContentionCount,
  setPageData,
  timerEndTime,
  presentingTeamId,
}: AddContentionModalProps) {
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>();

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timerEndTime) {
      interval = setInterval(() => {
        const now = Date.now();
        const remaining = Math.max(0, Math.floor((timerEndTime - now) / 1000));
        setTimeLeft(remaining);
        if (remaining === 0) {
          clearInterval(interval);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerEndTime]);

  const contentionState = contentionData?.state;

  useEffect(() => {
    if (contentionState === "Inactive" || contentionState === "Paused") {
      onClose();
      setSubject("");
      setDescription("");
    }

  }, [contentionState, onClose]);

  const handleSubmit = async () => {
    if (contentionState === "Inactive" || contentionState === "Paused") {
      toast.error(
        "The contention process is not active. You cannot file contentions now."
      );
      return;
    }
    if (pageData.contentionsLeft <= 0) {
      toast.error("You have no contentions left.");
      return;
    }
    if (!subject || !description) {
      toast.error("Please fill out both subject and description.");
      return;
    }

    setIsSubmitting(true);

    try {
      const now = new Date();
      const response = await axios.post("/api/contention/fileContention", {
        subject,
        description,
        ps_id,
        presentingTeamId,
        now,
      });

      if (response.status === 200) {
      toast.success("Contention submitted successfully!");
      }else{
        toast.error("Failed to submit contention. Please try again.");
        return;
      }
      //console.log(response.data);
      setSubject("");
      setDescription("");
      const updatedContentionsLeft = pageData.contentionsLeft - 1;
      setContentionCount(updatedContentionsLeft);
      setPageData({
        ...pageData,  
        contentionsLeft: updatedContentionsLeft,
      });
      onClose();

    } catch (error) {
      console.error("Error submitting contention:", error);
      
      if (axios.isAxiosError(error) && error.response?.data?.error) {
        toast.error(error.response.data.error);
      } else {
        toast.error("An unknown error occurred. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };



  const onClosePopUp = () => {
    if (isSubmitting) return;
    setSubject("");
    setDescription("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClosePopUp}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        <button
          onClick={onClosePopUp}
          className="absolute top-6 right-6 text-gray-400 hover:text-white transition-colors z-10 cursor-pointer"
          disabled={isSubmitting}
        >
          <X size={28} />
        </button>

        {/* Content Container */}
        <div className="space-y-8 pt-4">
          {/* Team Info - 2x2 Grid */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-green-400 font-semibold text-sm mb-1">
                Your Team ID :&nbsp;
                <span className="font-mono text-base">
                  {pageData.allotted_ID}
                </span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-green-400 font-semibold text-sm mb-1">
                Contention Count :&nbsp;
                <span className="font-mono text-base">
                  {pageData.contentionsLeft}
                </span>
              </p>
            </div>
            <div>
              <p className="text-green-400 font-semibold text-sm mb-1">
                Participating Team ID :&nbsp;
                <span className="font-mono text-base">
                  {presentingTeamId || "N/A"}
                </span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-green-400 font-semibold text-sm mb-1">
                Time Remaining :&nbsp;
                <span className="font-mono text-base">{timeLeft !== null ? `${Math.floor(timeLeft! / 60)}:${(timeLeft! % 60).toString().padStart(2, "0")}` : "N/A"}</span>
              </p>
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-6 pt-6">
            <div>
              <label className="text-green-400 font-semibold block mb-3 text-sm">
                Subject of Contention:
              </label>
              <input
                type="text"
                placeholder="Enter Subject of Contention"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-black border-2 border-green-400 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-green-300 placeholder:text-gray-600 transition-colors"
                disabled={isSubmitting}
              />
            </div>
            <div>
              <label className="text-green-400 font-semibold block mb-3 text-sm">
                Description of Contention:
              </label>
              <textarea
                placeholder="Enter Description of Contention..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-black border-2 border-green-400 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-green-300 placeholder:text-gray-600 transition-colors resize-none"
                rows={6}
                disabled={isSubmitting}
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            className="w-full bg-green-400 text-black font-bold py-3 rounded-lg hover:bg-green-300 transition-colors shadow-[0_0_20px_rgba(0,255,0,0.6)] text-base mt-8 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            disabled={
              !subject ||
              !description ||
              pageData.contentionsLeft === 0 ||
              contentionState === "Paused" ||
              contentionState === "Inactive" ||
              isSubmitting 
            }
          >
            {isSubmitting ? "Submitting..." : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
}