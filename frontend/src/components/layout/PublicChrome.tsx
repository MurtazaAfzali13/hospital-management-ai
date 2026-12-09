"use client";

import React from "react";
import { usePathname } from "@/i18n/routing";
import Navbar from "@/components/homepage/Navbar";
import Footer from "@/components/homepage/Footer";

interface PublicChromeProps {
  children: React.ReactNode;
}

/**
 * Hides the public Navbar/Footer on the Doctor Dashboard shell
 * so they don't clash with the fixed doctor sidebar.
 * Patient dashboard and all public routes keep the chrome.
 */
export function PublicChrome({ children }: PublicChromeProps) {
  const pathname = usePathname();
  const isDoctorDashboard =
    pathname === "/dashboard/doctor" ||
    pathname.startsWith("/dashboard/doctor/");

  return (
    <>
      {!isDoctorDashboard && <Navbar />}
      {children}
      {!isDoctorDashboard && <Footer />}
    </>
  );
}
