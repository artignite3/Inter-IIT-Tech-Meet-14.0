"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { Squash as Hamburger } from "hamburger-react";
import { Dispatch, SetStateAction } from "react";
import { gsap } from "gsap";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

const Navbar = () => {
  const { isAuthenticated, logout, user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileDropdownOpen, setMobileDropdownOpen] = useState(false);

  const navbarRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const logoRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const mobileDropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    // Auth status is now managed by AuthContext
    // No need for manual checking
  }, []);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);

      if (menuOpen) {
        handleMobileMenuToggle(false);
      }

      await logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuOpen &&
        navbarRef.current &&
        !navbarRef.current.contains(event.target as Node)
      ) {
        handleMobileMenuToggle(false);
      }
    };

    const handleScroll = () => {
      if (menuOpen) {
        handleMobileMenuToggle(false);
      }
      // Close dropdown menus on scroll
      if (dropdownOpen) {
        setDropdownOpen(false);
      }
      if (mobileDropdownOpen) {
        setMobileDropdownOpen(false);
      }
    };

    if (menuOpen || dropdownOpen || mobileDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      window.addEventListener("scroll", handleScroll);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [menuOpen, dropdownOpen, mobileDropdownOpen]);

  useEffect(() => {
    const handleScroll = () => {
      const newScrolled = window.scrollY > 20;
      if (newScrolled !== scrolled) {
        setScrolled(newScrolled);

        if (navbarRef.current) {
          gsap.to(navbarRef.current, {
            backgroundColor: newScrolled
              ? "rgba(0, 0, 0, 0.6)"
              : "rgba(0, 0, 0, 0.7)",
            backdropFilter: newScrolled ? "blur(20px)" : "blur(20px)",
            boxShadow: newScrolled
              ? "0 8px 32px rgba(0, 0, 0, 0.2)"
              : "0 4px 16px rgba(0, 0, 0, 0.1)",
            duration: 0.6,
            ease: "power2.out",
          });
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [scrolled]);

  useEffect(() => {
    const tl = gsap.timeline();
    const buttonRef = document.querySelector(".auth-button");

    if (navbarRef.current) {
      gsap.set(navbarRef.current, {
        backgroundColor: "rgba(0, 0, 0, 0.7)",
        backdropFilter: "blur(10px)",
        boxShadow: "0 4px 16px rgba(0, 0, 0, 0.1)",
      });
    }

    tl.fromTo(
      navbarRef.current,
      { y: -80, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, ease: "power3.out" }
    )
      .fromTo(
        logoRef.current,
        { opacity: 0, scale: 0.9 },
        { opacity: 1, scale: 1, duration: 0.8, ease: "power2.out" },
        "-=0.6"
      )
      .fromTo(
        [
          ...linkRefs.current.filter(Boolean),
          document.querySelector(".more-menu-button"), // include 'More' dropdown
        ],
        { y: -20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: "power2.out",
        },
        "-=0.5"
      )
      .fromTo(
        buttonRef,
        { y: -20, opacity: 0, scale: 0.9 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.6,
          ease: "power2.out",
        },
        "-=0.3"
      );
  }, []);

  useEffect(() => {
    if (!mobileMenuRef.current) return;

    const menu = mobileMenuRef.current;
    const items = menu.querySelectorAll(".mobile-menu-item");

    gsap.killTweensOf([menu, items]);

    const tl = gsap.timeline();

    if (menuOpen) {
      gsap.set(menu, {
        display: "block",
        opacity: 0,
        scaleY: 0,
        transformOrigin: "top center",
      });

      gsap.set(items, {
        y: -10,
        opacity: 0,
        scale: 0.95,
      });
      tl.to(menu, {
        scaleY: 1,
        opacity: 1,
        duration: 0.4,
        ease: "power3.out",
      });
      tl.to(
        items,
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.5,
          stagger: 0.06,
          ease: "back.out(1.2)",
        },
        "-=0.2"
      );
    } else {
      tl.to(items, {
        y: -15,
        opacity: 0,
        scale: 0.95,
        duration: 0.3,
        stagger: 0.04,
        ease: "power2.in",
      });

      tl.to(
        menu,
        {
          scaleY: 0,
          opacity: 0,
          duration: 0.35,
          ease: "power3.in",
          onComplete: () => {
            gsap.set(menu, { display: "none" });
          },
        },
        "-=0.1"
      );
    }

    return () => {
      gsap.killTweensOf([menu, items]);
    };
  }, [menuOpen]);

  const handleLinkHover = (index: number, isHovering: boolean) => {
    const link = linkRefs.current[index];
    if (link) {
      gsap.to(link, {
        y: isHovering ? -3 : 0,
        duration: 0.3,
        ease: "power2.out",
      });
    }
  };

  const handleMobileMenuToggle: Dispatch<SetStateAction<boolean>> = (value) => {
    setOpen(value);
    setMenuOpen(value);
  };

  return (
    <div
      ref={navbarRef}
      className="fixed flex flex-col items-center left-0 w-full z-50 sm:h-20 text-white sm:py-3 transition-all duration-300 ease-in-out"
      style={{
        background: "rgba(255, 255, 255, 0.1)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
      }}
    >
      <div className="sm:text-2xl font-bold flex justify-between items-center w-full max-w-7xl sm:px-4 px-4 py-3 sm:py-0">
        <div
          ref={logoRef}
          className="flex justify-center -mt-2 items-center cursor-pointer"
          onClick={() => {
            router.push("/");
          }}
        >
          <Image
            src="/logo.svg"
            alt="Logo"
            width={65}
            height={65}
            className="lg:w-[70px] lg:h-[70px] w-[60px] h-[60px]"
            priority
          />
          <div className="-space-y-1 sm:-space-y-1.5 tracking-wide">
            <h3 className="text-xs sm:text-sm">INTER IIT</h3>
            <h3 className="text-xs sm:text-sm">TECH MEET 14.0</h3>
          </div>
        </div>

        <div
          ref={linksRef}
          className="hidden lg:flex items-center tracking-widest font-normal text-base lg:text-lg gap-6 xl:gap-8 source-code-pro"
        >
          {[
            { href: "/", text: "Home" },
            { href: "/problem-statement", text: "Problem Statement" },
            { href: "/faqs", text: "FAQs" },
            {
              href: "/contact-us",
              text: "Contact Us",
            },
            {
              href: "/leaderboard",
              text: "Leaderboard",
            },
          ].map((link, index) => (
            <Link
              key={link.href}
              href={link.href}
              ref={(el) => {
                linkRefs.current[index] = el;
              }}
              className="text-[#7EB875] hover:text-[#00E933] transition-colors ease-out duration-300 relative group"
              onMouseEnter={() => handleLinkHover(index, true)}
              onMouseLeave={() => handleLinkHover(index, false)}
            >
              {link.text}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#00E933] transition-all duration-300 ease-out group-hover:w-full"></span>
            </Link>
          ))}

          {/* Dropdown Menu */}
          <Menu as="div" className="relative" ref={dropdownRef}>
            {({ open }) => {
              return (
                <>
                  <MenuButton className="more-menu-button text-[#7EB875] hover:text-[#00E933] transition-colors ease-out duration-300 relative group flex items-center gap-1">
                    More
                    <svg
                      className={`w-4 h-4 transition-transform duration-200 ${
                        open ? "rotate-180" : ""
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#00E933] transition-all duration-300 ease-out group-hover:w-full"></span>
                  </MenuButton>

                  <MenuItems
                    transition
                    className="absolute right-0 mt-2 w-56 origin-top-right rounded-xl border border-white/10 bg-black/80 backdrop-blur-md p-1 text-sm shadow-lg transition duration-100 ease-out [--anchor-gap:--spacing(1)] focus:outline-none data-[closed]:scale-95 data-[closed]:opacity-0"
                  >
                    <MenuItem>
                      <Link
                        href="/contingent-portal"
                        className="group flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[#7EB875] hover:text-[#00E933] hover:bg-white/10 transition-all duration-200"
                      >
                        Contingent Portal
                      </Link>
                    </MenuItem>
                    <div className="my-1 h-px bg-white/10" />
                    <MenuItem>
                      <Link
                        href="/submission"
                        className="group flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[#7EB875] hover:text-[#00E933] hover:bg-white/10 transition-all duration-200"
                      >
                        PS Submission
                      </Link>
                    </MenuItem>
                    <div className="my-1 h-px bg-white/10" />
                    <MenuItem>
                      <Link
                        href="/ps-registrations"
                        className="group flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[#7EB875] hover:text-[#00E933] hover:bg-white/10 transition-all duration-200"
                      >
                        PS Registration
                      </Link>
                    </MenuItem>
                    <div className="my-1 h-px bg-white/10" />
                    <MenuItem>
                      <Link
                        href="/team"
                        className="group flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[#7EB875] hover:text-[#00E933] hover:bg-white/10 transition-all duration-200"
                      >
                        Team
                      </Link>
                    </MenuItem>
                    {user?.role === "admin" && (
                      <>
                        <div className="my-1 h-px bg-white/10" />
                        <MenuItem>
                          <Link
                            href="/admin"
                            className="group flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[#7EB875] hover:text-[#00E933] hover:bg-white/10 transition-all duration-200"
                          >
                            Admin portal
                          </Link>
                        </MenuItem>
                      </>
                    )}
                  </MenuItems>
                </>
              );
            }}
          </Menu>

          {/* Conditional Auth Button */}
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <button
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="border border-red-500 text-red-400 text-sm px-4 py-2 rounded-md hover:text-white hover:cursor-pointer hover:bg-red-500 transition-all duration-300 ease-out relative overflow-hidden group auth-button disabled:opacity-50 disabled:cursor-not-allowed"
                onMouseEnter={(e) => {
                  if (!isLoggingOut) {
                    gsap.to(e.currentTarget, {
                      scale: 1.02,
                      duration: 0.3,
                      ease: "power2.out",
                    });
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isLoggingOut) {
                    gsap.to(e.currentTarget, {
                      scale: 1,
                      duration: 0.3,
                      ease: "power2.out",
                    });
                  }
                }}
              >
                <span className="relative z-10">
                  {isLoggingOut ? "Logging Out..." : "Log Out"}
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-red-600 transform scale-x-0 origin-left transition-transform duration-300 ease-out group-hover:scale-x-100"></div>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="border border-[#00E933] text-[#7EB875] text-sm px-4 py-2 rounded-md hover:text-black hover:cursor-pointer hover:bg-[#03b02e] transition-all duration-300 ease-out relative overflow-hidden group auth-button"
              onMouseEnter={(e) => {
                gsap.to(e.currentTarget, {
                  scale: 1.02,
                  duration: 0.3,
                  ease: "power2.out",
                });
              }}
              onMouseLeave={(e) => {
                gsap.to(e.currentTarget, {
                  scale: 1,
                  duration: 0.3,
                  ease: "power2.out",
                });
              }}
            >
              <span className="relative z-10">Log In</span>
              <div className="absolute inset-0 bg-gradient-to-r from-[#00E933] to-[#00DA3A] transform scale-x-0 origin-left transition-transform duration-300 ease-out group-hover:scale-x-100"></div>
            </Link>
          )}
        </div>

        {/* ***** FOR MOBILE ***** */}
        <div className="flex lg:hidden items-center gap-2 sm:gap-3 mt-2">
          <Hamburger
            label="Show menu"
            hideOutline={false}
            toggled={isOpen}
            toggle={handleMobileMenuToggle}
            color="#00DA3A"
            duration={0.4}
            size={28}
            rounded
          />
        </div>
      </div>

      <div
        ref={mobileMenuRef}
        className="w-full transition-all duration-300 overflow-hidden px-4 py-4 border-t border-white/10"
        style={{
          display: "none",
          backdropFilter: "blur(20px)",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
        }}
      >
        <div className="text-[#7EB875] tracking-widest source-code-pro flex flex-col items-start gap-4">
          {[
            { href: "/", text: "Home" },
            { href: "/problem-statement", text: "Problem Statement" },
            { href: "/faqs", text: "FAQs" },
            {
              href: "/contact-us",
              text: "Contact Us",
            },
            {
              href: "/leaderboard",
              text: "Leaderboard",
            },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="mobile-menu-item hover:text-[#00E933] duration-300 hover:translate-x-1 transform transition-all ease-out py-2 w-full"
              onClick={() => handleMobileMenuToggle(false)}
            >
              {link.text}
            </Link>
          ))}

          {/* Mobile Dropdown Menu */}
          <Menu as="div" className="relative w-full" ref={mobileDropdownRef}>
            {({ open }) => {
              return (
                <>
                  <MenuButton className="mobile-menu-item hover:text-[#00E933] duration-300 hover:translate-x-1 transform transition-all ease-out py-2 w-full flex items-center justify-between">
                    More
                    <svg
                      className={`w-4 h-4 transition-transform duration-200 ${
                        open ? "rotate-180" : ""
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </MenuButton>

                  <MenuItems
                    transition
                    className="w-full mt-2 rounded-xl border border-white/10 bg-black/60 backdrop-blur-md p-1 text-sm shadow-lg transition duration-100 ease-out focus:outline-none data-[closed]:scale-95 data-[closed]:opacity-0"
                  >
                    <MenuItem>
                      <Link
                        href="/contingent-portal"
                        className="group flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[#7EB875] hover:text-[#00E933] hover:bg-white/10 transition-all duration-200"
                        onClick={() => handleMobileMenuToggle(false)}
                      >
                        Contingent Portal
                      </Link>
                    </MenuItem>
                    <div className="my-1 h-px bg-white/10" />
                    <MenuItem>
                      <Link
                        href="/submission"
                        className="group flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[#7EB875] hover:text-[#00E933] hover:bg-white/10 transition-all duration-200"
                        onClick={() => handleMobileMenuToggle(false)}
                      >
                        PS Submission
                      </Link>
                    </MenuItem>
                    <div className="my-1 h-px bg-white/10" />
                    <MenuItem>
                      <Link
                        href="/ps-registrations"
                        className="group flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[#7EB875] hover:text-[#00E933] hover:bg-white/10 transition-all duration-200"
                        onClick={() => handleMobileMenuToggle(false)}
                      >
                        PS Registration
                      </Link>
                    </MenuItem>
                    <div className="my-1 h-px bg-white/10" />
                    <MenuItem>
                      <Link
                        href="/team"
                        className="group flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[#7EB875] hover:text-[#00E933] hover:bg-white/10 transition-all duration-200"
                        onClick={() => handleMobileMenuToggle(false)}
                      >
                        Team
                      </Link>
                    </MenuItem>
                    {user?.role === "admin" && (
                      <>
                        <div className="my-1 h-px bg-white/10" />
                        <MenuItem>
                          <Link
                            href="/admin"
                            className="group flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[#7EB875] hover:text-[#00E933] hover:bg-white/10 transition-all duration-200"
                          >
                            Admin portal
                          </Link>
                        </MenuItem>
                      </>
                    )}
                  </MenuItems>
                </>
              );
            }}
          </Menu>

          {/* Mobile Auth Button */}
          {isAuthenticated ? (
            <div className="flex flex-col gap-2 mt-2">
              <button
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="mobile-menu-item border border-red-500 text-red-400 text-sm px-4 py-2 rounded-md hover:text-white hover:bg-red-500 transition-all duration-300 ease-out disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoggingOut ? "Logging Out..." : "Log Out"}
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              onClick={() => {
                handleMobileMenuToggle(false);
              }}
              className="mobile-menu-item border border-[#00E933] text-[#7EB875] text-sm px-4 py-2 rounded-md hover:text-black hover:bg-[#00E933] transition-all duration-300 ease-out mt-2"
            >
              Log In
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default Navbar;
