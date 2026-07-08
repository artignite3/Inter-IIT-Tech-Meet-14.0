"use client";
import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import Image from "next/image";
import { ChevronDown, Check } from "lucide-react";
import { Menu } from "@headlessui/react";
import { toast, Toaster } from "sonner";
import axios from "axios";

type Gender = "MALE" | "FEMALE";

interface ProblemStatement {
  ps_id: string;
  name: string;
  level: string;
  domain: string;
}

interface Member {
  id: string;
  firstName: string;
  lastName: string;
  gender: Gender | null;
  needsAccommodation: boolean | null;
  collegeEmail?: string;
}

interface PSWithMembers {
  ps: ProblemStatement;
  members: Member[];
}

interface AdminMember {
  id: string;
  firstName: string;
  lastName: string;
  designation: string;
  collegeEmail: string;
  phoneNumber: string;
  age: number;
  discordUser: string;
  discordId: string;
  tshirtSize: string;
  foodPreference: string;
  Alloted_Number: string;
}

interface AdminAccommodation {
  needsAccommodation: boolean | null;
  gender: Gender | null;
}

export default function AccommodationPage() {
  const [problemStatements, setProblemStatements] = useState<
    ProblemStatement[]
  >([]);
  const [selectedLevel, setSelectedLevel] = useState<string>("All");
  const [selectedPSName, setSelectedPSName] = useState<string>("All");
  const [psGroupedMembers, setPsGroupedMembers] = useState<PSWithMembers[]>([]);
  const [allPsMembers, setAllPsMembers] = useState<PSWithMembers[]>([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [adminMembers, setAdminMembers] = useState<AdminMember[]>([]);
  const [adminAccommodations, setAdminAccommodations] = useState<{
    [userId: string]: AdminAccommodation;
  }>({});
  const [selectedPSDomain, setSelectedPSDomain] = useState<string>("");

  const levelDropdownRef = useRef<HTMLDivElement | null>(null);
  const psDropdownRef = useRef<HTMLDivElement | null>(null);

  // **OPTIMIZATION 1: Fetch all data once on mount**
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        // Parallel fetch all data at once
        const [psData, adminData, membersData] = await Promise.all([
          axios.get("/api/accommodation/problem-statement"),
          axios.get("/api/accommodation/admins"),
          axios.get("/api/accommodation/members"),
        ]);

        setProblemStatements(psData.data);
        setAdminMembers(adminData.data);
        setAllPsMembers(membersData.data);

        // Initialize admin accommodations
        const accommodations: { [userId: string]: AdminAccommodation } = {};
        adminData.data.forEach((admin: AdminMember) => {
          accommodations[admin.id] = {
            needsAccommodation: null,
            gender: null,
          };
        });
        setAdminAccommodations(accommodations);
      } catch (error) {
        console.error("Error loading data:", error);
        toast.error("Failed to load data. Please refresh the page.");
      } finally {
        setLoading(false);
      }
    };
    initializeData();
  }, []); // Only run once on mount

  // Get unique levels
  const levels = useMemo(
    () => [
      "All",
      ...Array.from(new Set(problemStatements.map((ps) => ps.level))),
    ],
    [problemStatements]
  );

  // Get filtered PS based on selected level
  const filteredPS = useMemo(
    () =>
      selectedLevel && selectedLevel !== "All"
        ? problemStatements.filter((ps) => ps.level === selectedLevel)
        : problemStatements,
    [selectedLevel, problemStatements]
  );

  const psNames = useMemo(
    () => [
      "All",
      ...filteredPS.map((ps) => ({ name: ps.name, domain: ps.domain })),
    ],
    [filteredPS]
  );

  // **OPTIMIZATION 2: Remove admin duplicates once, not on every change**
  const cleanedMembers = useMemo(() => {
    if (adminMembers.length === 0) return allPsMembers;

    const adminIds = new Set(adminMembers.map((admin) => admin.id));
    return allPsMembers.map((group) => ({
      ...group,
      members: group.members.filter((member) => !adminIds.has(member.id)),
    }));
  }, [allPsMembers, adminMembers]);

  // **OPTIMIZATION 3: Filter displayed members efficiently**
  const displayedMembers = useMemo(() => {
    let filtered = cleanedMembers;

    if (selectedLevel && selectedLevel !== "All") {
      filtered = filtered.filter((group) => group.ps.level === selectedLevel);
    }

    if (selectedPSName && selectedPSName !== "All") {
      filtered = filtered.filter((group) => group.ps.name === selectedPSName);
    }

    if (selectedPSName === "ISRO" && selectedPSDomain) {
      filtered = filtered.filter(
        (group) => group.ps.domain === selectedPSDomain
      );
    }

    return filtered;
  }, [cleanedMembers, selectedLevel, selectedPSName, selectedPSDomain]);

  // Update displayed members for UI
  useEffect(() => {
    setPsGroupedMembers(displayedMembers);
  }, [displayedMembers]);

  // **OPTIMIZATION 4: Batch state updates**
  const updateMembersByEmail = useCallback(
    (collegeEmail: string, updates: Partial<Member>) => {
      setAllPsMembers((prev) =>
        prev.map((group) => ({
          ...group,
          members: group.members.map((m) =>
            m.collegeEmail === collegeEmail ? { ...m, ...updates } : m
          ),
        }))
      );
    },
    []
  );

  const handleAdminAccommodationChange = useCallback(
    (adminId: string, value: boolean) => {
      const admin = adminMembers.find((a) => a.id === adminId);
      if (!admin) return;

      // Update admin state
      setAdminAccommodations((prev) => ({
        ...prev,
        [adminId]: { ...prev[adminId], needsAccommodation: value },
      }));

      // Sync to members with same email
      updateMembersByEmail(admin.collegeEmail, { needsAccommodation: value });
    },
    [adminMembers, updateMembersByEmail]
  );

  const handleAdminGenderChange = useCallback(
    (adminId: string, gender: Gender) => {
      const admin = adminMembers.find((a) => a.id === adminId);
      if (!admin) return;

      setAdminAccommodations((prev) => ({
        ...prev,
        [adminId]: { ...prev[adminId], gender },
      }));

      updateMembersByEmail(admin.collegeEmail, { gender });
    },
    [adminMembers, updateMembersByEmail]
  );

  const handleAccommodation = useCallback(
    (psId: string, memberId: string, value: boolean, collegeEmail?: string) => {
      const email =
        collegeEmail ||
        allPsMembers.flatMap((g) => g.members).find((m) => m.id === memberId)
          ?.collegeEmail;

      if (email) {
        updateMembersByEmail(email, { needsAccommodation: value });

        // Sync to admin if exists
        const admin = adminMembers.find((a) => a.collegeEmail === email);
        if (admin) {
          setAdminAccommodations((prev) => ({
            ...prev,
            [admin.id]: { ...prev[admin.id], needsAccommodation: value },
          }));
        }
      }
    },
    [allPsMembers, adminMembers, updateMembersByEmail]
  );

  const handleGenderSelect = useCallback(
    (psId: string, memberId: string, gender: Gender, collegeEmail?: string) => {
      const email =
        collegeEmail ||
        allPsMembers.flatMap((g) => g.members).find((m) => m.id === memberId)
          ?.collegeEmail;

      if (email) {
        updateMembersByEmail(email, { gender });

        // Sync to admin if exists
        const admin = adminMembers.find((a) => a.collegeEmail === email);
        if (admin) {
          setAdminAccommodations((prev) => ({
            ...prev,
            [admin.id]: { ...prev[admin.id], gender },
          }));
        }
      }
    },
    [allPsMembers, adminMembers, updateMembersByEmail]
  );

  // **OPTIMIZATION 5: Efficient form validation**
  const isFormComplete = useMemo(() => {
    // Check admin members
    const adminComplete = adminMembers.every(
      (admin) =>
        adminAccommodations[admin.id]?.gender &&
        adminAccommodations[admin.id]?.needsAccommodation !== null
    );

    // Check ALL PS members
    const membersComplete = cleanedMembers.every((group) =>
      group.members.every(
        (member) => member.gender && member.needsAccommodation !== null
      )
    );

    return (
      adminComplete &&
      membersComplete &&
      (adminMembers.length > 0 ||
        cleanedMembers.some((g) => g.members.length > 0))
    );
  }, [adminMembers, adminAccommodations, cleanedMembers]);

  const validateAll = useCallback(() => {
    // Validate admins
    for (const admin of adminMembers) {
      if (!adminAccommodations[admin.id]?.gender) {
        toast.error(
          `Please select gender for ${admin.firstName} ${admin.lastName}`
        );
        return false;
      }
      if (adminAccommodations[admin.id]?.needsAccommodation === null) {
        toast.error(
          `Please select accommodation for ${admin.firstName} ${admin.lastName}`
        );
        return false;
      }
    }

    // Validate members
    for (const group of cleanedMembers) {
      for (const member of group.members) {
        if (member.gender === null) {
          toast.error(
            `Please select gender for ${member.firstName} ${member.lastName}`
          );
          return false;
        }
        if (member.needsAccommodation === null) {
          toast.error(
            `Please select accommodation for ${member.firstName} ${member.lastName}`
          );
          return false;
        }
      }
    }
    return true;
  }, [adminMembers, adminAccommodations, cleanedMembers]);

  // **OPTIMIZATION 6: Optimized submit with progress tracking**
  const handleSubmit = useCallback(async () => {
    if (!validateAll()) return;

    setSaving(true);
    const toastId = toast.loading("Submitting accommodation data...");

    try {
      const submitData = [
        ...adminMembers.map((admin) => ({
          id: admin.id,
          gender: adminAccommodations[admin.id]?.gender as Gender,
          needsAccommodation: adminAccommodations[admin.id]
            ?.needsAccommodation as boolean,
        })),
        ...cleanedMembers.flatMap((group) =>
          group.members.map((m) => ({
            id: m.id,
            gender: m.gender as Gender,
            needsAccommodation: m.needsAccommodation as boolean,
          }))
        ),
      ];

      console.log(`Submitting ${submitData.length} records...`);

      await axios.post(
        "/api/accommodation/submit",
        { data: submitData },
      );

      toast.success("Accommodation details submitted successfully!", {
        id: toastId,
      });

      // Optionally refresh data
      // await fetchAllMembers();
    } catch (error: any) {
      console.error("Submit error:", error);

      if (error.code === "ECONNABORTED") {
        toast.error("Request timeout. Please try again.", { id: toastId });
      } else {
        toast.error(
          error.response?.data?.error || error.message || "Failed to submit",
          { id: toastId }
        );
      }
    } finally {
      setSaving(false);
    }
  }, [validateAll, adminMembers, adminAccommodations, cleanedMembers]);

  return (
    <div className="min-h-screen text-[#9CC19D]">
      {/* Mobile Warning - Show only on screens smaller than lg (1024px) */}
      <div className="lg:hidden flex items-center justify-center min-h-screen px-4">
        <div
          className="relative backdrop-blur-sm border-2 rounded-2xl p-6 max-w-md text-center"
          style={{
            borderColor: "rgba(0, 218, 57, 0.5)",
            boxShadow: "0 0 40px rgba(0, 218, 57, 0.2)",
          }}
        >
          <div className="absolute inset-0 -z-10">
            <Image
              src="/login_frame.svg"
              alt=""
              fill
              className="object-cover"
              priority
              aria-hidden="true"
            />
          </div>
          <h2
            className="text-2xl font-bold mb-4 uppercase gothic"
            style={{
              color: "#00da3a",
              letterSpacing: "0.05em",
            }}
          >
            Desktop Required
          </h2>
          <p
            className="text-base source-code-pro mb-2"
            style={{ color: "#9CC19D" }}
          >
            The accommodation form requires a larger screen for optimal
            experience.
          </p>
          <p
            className="text-sm source-code-pro"
            style={{ color: "#9CC19D", opacity: 0.8 }}
          >
            Please use a laptop or desktop computer to access this page.
          </p>
        </div>
      </div>

      {/* Desktop Content - Show only on lg screens and above */}
      <div className="hidden lg:block w-full max-w-7xl mx-auto px-4 py-6">
        {/* Admin Accommodation Section */}
        {adminMembers.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2
                className="text-3xl font-bold uppercase py-10 gothic"
                style={{
                  color: "#00da3a",
                  letterSpacing: "0.05em",
                }}
              >
                ADMIN ACCOMMODATION
              </h2>
            </div>

            <div
              className="relative backdrop-blur-sm border-2 rounded-xl sm:rounded-2xl md:rounded-3xl p-3 sm:p-4 md:p-6 lg:p-8"
              style={{
                borderColor: "rgba(0, 218, 57, 0.5)",
                boxShadow: "0 0 40px rgba(0, 218, 57, 0.2)",
                overflow: "visible",
              }}
            >
              <div className="absolute inset-0 -z-10">
                <Image
                  src="/login_frame.svg"
                  alt=""
                  fill
                  className="object-cover"
                  priority
                  aria-hidden="true"
                />
              </div>

              {/* Header row - hidden on mobile */}
              <div className="hidden md:grid grid-cols-12 gap-4 mb-4 pb-4 items-center">
                <div className="col-span-4">
                  <span
                    className="text-md font-semibold tracking-wider gothic"
                    style={{ color: "#01DA39" }}
                  >
                    NAME
                  </span>
                </div>
                <div className="col-span-4">
                  <span
                    className="text-md font-semibold tracking-wider gothic"
                    style={{ color: "#01DA39" }}
                  >
                    ACCOMMODATION
                  </span>
                </div>
                <div className="col-span-4 flex justify-end">
                  <span
                    className="text-md font-semibold tracking-wider gothic"
                    style={{ color: "#01DA39" }}
                  >
                    GENDER
                  </span>
                </div>
              </div>

              {/* Divider */}
              <div className="flex justify-center mb-6">
                <div
                  className="w-full max-w-[1100px] h-px md:h-0.5 rounded-full"
                  style={{
                    background:
                      "linear-gradient(to right, rgba(0,0,0,0.15), #00da39, rgba(0,0,0,0.15))",
                  }}
                />
              </div>

              {/* Admin Members */}
              <div
                className="space-y-3 md:space-y-4"
                style={{ overflow: "visible" }}
              >
                {adminMembers.map((admin) => (
                  <React.Fragment key={admin.id}>
                    {/* Desktop view */}
                    <div
                      className="hidden md:grid grid-cols-12 gap-4 items-center px-5 py-3 rounded-lg transition bg-transparent hover:bg-[rgba(1,218,57,0.05)]"
                      style={{ overflow: "visible" }}
                    >
                      <div className="col-span-4">
                        <span
                          className="text-sm source-code-pro"
                          style={{ color: "#9CC19D" }}
                        >
                          {admin.firstName} {admin.lastName}
                        </span>
                      </div>

                      <div className="col-span-4 flex items-center gap-8">
                        <label className="flex items-center gap-3 cursor-pointer select-none py-2">
                          <div
                            onClick={() =>
                              handleAdminAccommodationChange(admin.id, true)
                            }
                            className="w-6 h-6 rounded-full border-2 cursor-pointer flex items-center justify-center transition-all hover:scale-102"
                            style={{
                              borderColor:
                                adminAccommodations[admin.id]
                                  ?.needsAccommodation === true
                                  ? "#01DA39"
                                  : "#9CC19D",
                              background:
                                adminAccommodations[admin.id]
                                  ?.needsAccommodation === true
                                  ? "#01DA39"
                                  : "transparent",
                            }}
                          >
                            {adminAccommodations[admin.id]
                              ?.needsAccommodation === true && (
                              <div
                                className="w-3 h-3 rounded-full"
                                style={{ background: "#000" }}
                              />
                            )}
                          </div>
                          <span
                            className="text-sm source-code-pro"
                            style={{ color: "#9CC19D" }}
                          >
                            Yes
                          </span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer select-none py-2">
                          <div
                            onClick={() =>
                              handleAdminAccommodationChange(admin.id, false)
                            }
                            className="w-6 h-6 rounded-full border-2 cursor-pointer flex items-center justify-center transition-all hover:scale-102"
                            style={{
                              borderColor:
                                adminAccommodations[admin.id]
                                  ?.needsAccommodation === false
                                  ? "#01DA39"
                                  : "#9CC19D",
                              background:
                                adminAccommodations[admin.id]
                                  ?.needsAccommodation === false
                                  ? "#01DA39"
                                  : "transparent",
                            }}
                          >
                            {adminAccommodations[admin.id]
                              ?.needsAccommodation === false && (
                              <div
                                className="w-3 h-3 rounded-full"
                                style={{ background: "#000" }}
                              />
                            )}
                          </div>
                          <span
                            className="text-sm source-code-pro"
                            style={{ color: "#9CC19D" }}
                          >
                            No
                          </span>
                        </label>
                      </div>

                      <div
                        className="col-span-4 flex justify-end source-code-pro"
                        data-dropdown-container
                      >
                        <div className="relative w-32 lg:w-40 z-[200]">
                          <Menu
                            as="div"
                            className="relative w-full h-full text-left"
                          >
                            <Menu.Button
                              className="w-full px-3 py-2 rounded-xl border flex items-center justify-between transition hover:bg-[rgba(156,193,157,0.05)] cursor-pointer"
                              style={{
                                borderColor: "rgba(156, 193, 157, 0.5)",
                                color: "#9CC19D",
                              }}
                            >
                              <span className="text-sm">
                                {adminAccommodations[admin.id]?.gender ||
                                  "Select"}
                              </span>
                              <ChevronDown size={14} />
                            </Menu.Button>

                            <Menu.Items
                              anchor="bottom end"
                              className="mt-2 w-32 lg:w-40 border rounded-lg shadow-2xl"
                              style={{
                                background: "#07120b",
                                borderColor: "rgba(156, 193, 157, 0.5)",
                                zIndex: 99999,
                              }}
                            >
                              {(["MALE", "FEMALE"] as const).map((g) => (
                                <Menu.Item key={g}>
                                  {({ active }) => (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleAdminGenderChange(admin.id, g);
                                      }}
                                      className={`w-full px-3 py-2 text-left text-sm flex items-center justify-between transition cursor-pointer ${
                                        active
                                          ? "bg-[#01DA39]/10 text-[#01DA39] w-full"
                                          : "text-[#9CC19D]"
                                      }`}
                                      style={{
                                        background:
                                          adminAccommodations[admin.id]
                                            ?.gender === g
                                            ? "rgba(1, 218, 57, 0.1)"
                                            : "transparent",
                                      }}
                                    >
                                      <span>{g}</span>
                                      {adminAccommodations[admin.id]?.gender ===
                                        g && <Check size={14} />}
                                    </button>
                                  )}
                                </Menu.Item>
                              ))}
                            </Menu.Items>
                          </Menu>
                        </div>
                      </div>
                    </div>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Selection Card */}
        <h2
          className="text-3xl font-bold mb-4 uppercase py-10 gothic"
          style={{
            color: "#00da3a",
            letterSpacing: "0.05em",
          }}
        >
          MEMBER ACCOMMODATION
        </h2>

        <div
          className="relative backdrop-blur-sm border-2 rounded-xl sm:rounded-2xl md:rounded-3xl p-3 sm:p-4 md:p-6 lg:p-8 mb-12 sm:mb-16 md:mb-20"
          style={{
            borderColor: "rgba(0, 218, 57, 0.5)",
            boxShadow: "0 0 40px rgba(0, 218, 57, 0.2)",
            overflow: "visible",
          }}
        >
          <div className="absolute inset-0 -z-10">
            <Image
              src="/login_frame.svg"
              alt=""
              fill
              className="object-cover"
              priority
              aria-hidden="true"
            />
          </div>

          <div className="flex flex-row items-end gap-4 mb-5">
            <div className="w-1/2">
              <div
                className="text-md font-semibold uppercase mb-2 gothic"
                style={{ color: "#01DA39" }}
              >
                Select PS Level
              </div>
            </div>
            <div className="w-full md:w-1/2">
              <div
                className="text-md font-semibold uppercase mb-2 gothic"
                style={{ color: "#01DA39" }}
              >
                Select Problem Statement
              </div>
            </div>
          </div>

          <div className="flex flex-row items-start gap-4">
            {/* PS Level Dropdown (Headless UI Menu) */}
            <div
              className="w-1/2 relative source-code-pro"
              ref={levelDropdownRef}
            >
              <label className="sr-only">PS Level</label>
              <Menu as="div" className="relative w-full h-full text-left">
                <Menu.Button
                  className="w-full cursor-pointer px-4 py-3 rounded-lg border flex items-center justify-between transition-colors hover:bg-[rgba(162,215,160,0.05)]"
                  style={{
                    background: "#03110a",
                    borderColor: "#A2D7A0",
                    color: selectedLevel ? "#A2D7A0" : "#A2D7A099",
                  }}
                >
                  <span className="truncate">
                    {selectedLevel
                      ? selectedLevel.replace(/_/g, " ")
                      : "Select PS Level"}
                  </span>
                  <ChevronDown size={16} style={{ color: "#A2D7A0" }} />
                </Menu.Button>

                <Menu.Items
                  anchor="bottom start"
                  className="mt-2 rounded-lg border bg-[#03110a] shadow-2xl max-h-60 overflow-auto focus:outline-none source-code-pro"
                  style={{
                    borderColor: "#A2D7A0",
                    zIndex: 99999,
                    width: "var(--button-width)",
                  }}
                >
                  {levels.map((level) => (
                    <Menu.Item key={level}>
                      {() => (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedLevel(level);
                            setSelectedPSName("All");
                          }}
                          className={`w-full text-left px-4 py-2.5 transition-colors text-sm cursor-pointer hover:bg-[rgba(162,215,160,0.08)]`}
                          style={{
                            color:
                              selectedLevel === level ? "#01DA39" : "#A2D7A0",
                            background:
                              selectedLevel === level
                                ? "rgba(1, 218, 57, 0.1)"
                                : "transparent",
                          }}
                        >
                          {level === "R_I" ? "R&I" : level.replace(/_/g, " ")}
                        </button>
                      )}
                    </Menu.Item>
                  ))}
                </Menu.Items>
              </Menu>
            </div>

            {/* PS Name Dropdown (Headless UI Menu) */}
            <div className="w-1/2 relative source-code-pro" ref={psDropdownRef}>
              <label className="sr-only">Problem Statement</label>
              <Menu as="div" className="relative w-full h-full text-left">
                <Menu.Button
                  disabled={!selectedLevel}
                  className="w-full px-4 py-3 rounded-lg border flex items-center justify-between transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer hover:bg-[rgba(162,215,160,0.05)]"
                  style={{
                    background: "#03110a",
                    borderColor: "#A2D7A0",
                    color: selectedPSName ? "#A2D7A0" : "#A2D7A099",
                  }}
                >
                  <span className="truncate">
                    {selectedPSName || "Select Problem Statement"}
                  </span>
                  <ChevronDown size={16} style={{ color: "#A2D7A0" }} />
                </Menu.Button>

                <Menu.Items
                  anchor="bottom start"
                  className="mt-2 rounded-lg border bg-[#03110a] shadow-2xl max-h-60 overflow-auto focus:outline-none source-code-pro"
                  style={{
                    borderColor: "#A2D7A0",
                    zIndex: 99999,
                    width: "var(--button-width)",
                  }}
                >
                  {psNames.map((ps, idx) => (
                    <Menu.Item key={idx}>
                      {() => {
                        // If ps is "All"
                        if (typeof ps === "string") {
                          return (
                            <button
                              type="button"
                              onClick={() => setSelectedPSName("All")}
                              className="w-full text-left px-4 py-2.5 text-sm hover:bg-[rgba(162,215,160,0.08)]"
                              style={{
                                color:
                                  selectedPSName === "All"
                                    ? "#01DA39"
                                    : "#A2D7A0",
                                background:
                                  selectedPSName === "All"
                                    ? "rgba(1, 218, 57, 0.1)"
                                    : "transparent",
                              }}
                            >
                              All
                            </button>
                          );
                        }

                        // If ps is an object: { name, domain }
                        return (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPSName(ps.name);
                              setSelectedPSDomain(ps.domain);
                            }}
                            className="w-full text-left px-4 py-2.5 text-sm hover:bg-[rgba(162,215,160,0.08)]"
                            style={{
                              color:
                                selectedPSName === ps.name
                                  ? "#01DA39"
                                  : "#A2D7A0",
                              background:
                                selectedPSName === ps.name
                                  ? "rgba(1, 218, 57, 0.1)"
                                  : "transparent",
                            }}
                          >
                            {ps.name}{" "}
                            {ps.name === "ISRO" ? `(${ps.domain})` : ""}
                          </button>
                        );
                      }}
                    </Menu.Item>
                  ))}
                </Menu.Items>
              </Menu>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-8">
            <span className="text-base" style={{ color: "#01DA39" }}>
              Loading members...
            </span>
          </div>
        )}

        {/* Members List - Grouped by PS */}
        {!loading && psGroupedMembers.length > 0 && (
          <div className="space-y-8">
            {psGroupedMembers.map((group) => (
              <div key={group.ps.ps_id}>
                {/* PS Name Header */}
                <h3
                  className="text-2xl font-bold mb-4 uppercase gothic"
                  style={{
                    color: "#00da3a",
                    letterSpacing: "0.05em",
                  }}
                >
                  {group.ps.name}{" "}
                  {group.ps.name === "ISRO" ? `(${group.ps.domain})` : ""} -{" "}
                  {group.ps.level === "R_I"
                    ? "R&I"
                    : group.ps.level.replace(/_/g, " ")}
                </h3>

                {/* Members Card for this PS */}
                <div
                  className="relative backdrop-blur-sm border-2 rounded-xl sm:rounded-2xl md:rounded-3xl p-3 sm:p-4 md:p-6 lg:p-8 mb-4 sm:mb-6"
                  style={{
                    borderColor: "rgba(0, 218, 57, 0.5)",
                    boxShadow: "0 0 40px rgba(0, 218, 57, 0.2)",
                    overflow: "visible",
                  }}
                >
                  <div className="absolute inset-0 -z-10">
                    <Image
                      src="/login_frame.svg"
                      alt=""
                      fill
                      className="object-cover"
                      priority
                      aria-hidden="true"
                    />
                  </div>

                  {/* Header row - hidden on mobile */}
                  <div className="grid grid-cols-12 gap-4 mb-4 pb-4 items-center">
                    <div className="col-span-4">
                      <span
                        className="text-md font-semibold tracking-wider gothic"
                        style={{ color: "#01DA39" }}
                      >
                        NAME
                      </span>
                    </div>
                    <div className="col-span-4">
                      <span
                        className="text-md font-semibold tracking-wider gothic"
                        style={{ color: "#01DA39" }}
                      >
                        ACCOMMODATION
                      </span>
                    </div>
                    <div className="col-span-4 flex justify-end">
                      <span
                        className="text-md font-semibold tracking-wider gothic"
                        style={{ color: "#01DA39" }}
                      >
                        GENDER
                      </span>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="flex justify-center mb-6">
                    <div
                      className="w-full max-w-[1100px] h-px md:h-0.5 rounded-full"
                      style={{
                        background:
                          "linear-gradient(to right, rgba(0,0,0,0.15), #00da39, rgba(0,0,0,0.15))",
                      }}
                    />
                  </div>

                  {/* Rows */}
                  <div
                    className="space-y-2 sm:space-y-3 md:space-y-4"
                    style={{ overflow: "visible" }}
                  >
                    {group.members.map((member) => (
                      <React.Fragment key={member.id}>
                        {/* Desktop view */}
                        <div
                          className="grid grid-cols-12 gap-4 items-center px-5 py-3 rounded-lg transition bg-transparent hover:bg-[rgba(1,218,57,0.05)]"
                          style={{ overflow: "visible" }}
                        >
                          <div className="col-span-4">
                            <span
                              className="text-sm source-code-pro"
                              style={{ color: "#9CC19D" }}
                            >
                              {member.firstName} {member.lastName}
                            </span>
                          </div>

                          <div className="col-span-4 flex items-center gap-8">
                            <label className="flex items-center gap-3 cursor-pointer select-none py-2">
                              <div
                                onClick={() =>
                                  handleAccommodation(
                                    group.ps.ps_id,
                                    member.id,
                                    true,
                                    member.collegeEmail
                                  )
                                }
                                className="w-6 h-6 rounded-full border-2 cursor-pointer flex items-center justify-center transition-all hover:scale-102"
                                style={{
                                  borderColor:
                                    member.needsAccommodation === true
                                      ? "#01DA39"
                                      : "#9CC19D",
                                  background:
                                    member.needsAccommodation === true
                                      ? "#01DA39"
                                      : "transparent",
                                }}
                              >
                                {member.needsAccommodation === true && (
                                  <div
                                    className="w-3 h-3 rounded-full"
                                    style={{ background: "#000" }}
                                  />
                                )}
                              </div>
                              <span
                                className="text-sm source-code-pro"
                                style={{ color: "#9CC19D" }}
                              >
                                Yes
                              </span>
                            </label>
                            <label className="flex items-center gap-3 cursor-pointer select-none py-2">
                              <div
                                onClick={() =>
                                  handleAccommodation(
                                    group.ps.ps_id,
                                    member.id,
                                    false,
                                    member.collegeEmail
                                  )
                                }
                                className="w-6 h-6 rounded-full border-2 cursor-pointer flex items-center justify-center transition-all hover:scale-102"
                                style={{
                                  borderColor:
                                    member.needsAccommodation === false
                                      ? "#01DA39"
                                      : "#9CC19D",
                                  background:
                                    member.needsAccommodation === false
                                      ? "#01DA39"
                                      : "transparent",
                                }}
                              >
                                {member.needsAccommodation === false && (
                                  <div
                                    className="w-3 h-3 rounded-full"
                                    style={{ background: "#000" }}
                                  />
                                )}
                              </div>
                              <span
                                className="text-sm source-code-pro"
                                style={{ color: "#9CC19D" }}
                              >
                                No
                              </span>
                            </label>
                          </div>

                          <div
                            className="col-span-4 flex justify-end source-code-pro"
                            data-dropdown-container
                          >
                            <div className="relative w-32 lg:w-40 z-[200]">
                              <Menu
                                as="div"
                                className="relative w-full h-full text-left"
                              >
                                <Menu.Button
                                  className="w-full px-3 py-2 rounded-xl border flex items-center justify-between transition hover:bg-[rgba(156,193,157,0.05)] cursor-pointer"
                                  style={{
                                    borderColor: "rgba(156, 193, 157, 0.5)",
                                    color: "#9CC19D",
                                  }}
                                >
                                  <span className="text-sm">
                                    {member.gender || "Select"}
                                  </span>
                                  <ChevronDown size={14} />
                                </Menu.Button>

                                <Menu.Items
                                  anchor="bottom end"
                                  className="mt-2 w-32 lg:w-40 border rounded-lg shadow-2xl"
                                  style={{
                                    background: "#07120b",
                                    borderColor: "rgba(156, 193, 157, 0.5)",
                                    zIndex: 99999,
                                  }}
                                >
                                  {(["MALE", "FEMALE"] as const).map((g) => (
                                    <Menu.Item key={g}>
                                      {({ active }) => (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleGenderSelect(
                                              group.ps.ps_id,
                                              member.id,
                                              g,
                                              member.collegeEmail
                                            )
                                          }
                                          className={`w-full px-3 py-2 text-left text-sm flex items-center justify-between transition cursor-pointer ${
                                            active
                                              ? "bg-[#01DA39]/10 text-[#01DA39]"
                                              : "text-[#9CC19D]"
                                          }`}
                                          style={{
                                            background:
                                              member.gender === g
                                                ? "rgba(1, 218, 57, 0.1)"
                                                : "transparent",
                                          }}
                                        >
                                          <span>{g}</span>
                                          {member.gender === g && (
                                            <Check size={14} />
                                          )}
                                        </button>
                                      )}
                                    </Menu.Item>
                                  ))}
                                </Menu.Items>
                              </Menu>
                            </div>
                          </div>
                        </div>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>
            ))}

            {/* Submit Button - Single button at the end */}
            <div className="flex justify-center pt-8">
              <div className="relative group w-auto">
                <button
                  onClick={handleSubmit}
                  disabled={saving || !isFormComplete}
                  className="w-auto px-8 py-4 rounded-lg font-bold text-lg transition source-code-pro cursor-pointer disabled:cursor-not-allowed"
                  style={{
                    background: "#01DA39",
                    color: "#000000",
                    boxShadow: "0 0 2px #01DA39, 0 2px 1px #01DA39",
                    textShadow: "0 0 10px #01DA39",
                    opacity: saving || !isFormComplete ? 0.5 : 1,
                  }}
                >
                  {saving ? "SUBMITTING..." : "SUBMIT"}
                </button>
                {!isFormComplete && !saving && (
                  <div
                    className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-4 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap text-sm"
                    style={{
                      background: "#07120b",
                      border: "1px solid rgba(1, 218, 57, 0.3)",
                      color: "#9CC19D",
                    }}
                  >
                    Please fill in all required fields for all admins, members,
                    and problem statements.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* No data message */}
        {!loading &&
          psGroupedMembers.length === 0 &&
          selectedLevel &&
          selectedPSName && (
            <div className="text-center py-16">
              <span className="text-base" style={{ color: "#9CC19D" }}>
                No members found for the selected problem statement.
              </span>
            </div>
          )}
      </div>
      <Toaster
        position="top-right"
        richColors
        closeButton
        toastOptions={{
          style: {
            background: "#07120b",
            border: "1px solid rgba(1, 218, 57, 0.3)",
            color: "#9CC19D",
          },
        }}
      />
    </div>
  );
}
