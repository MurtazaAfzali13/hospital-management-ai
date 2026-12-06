"use client";

import { useState } from "react";
import { PatientSidebar } from "./PatientSidebar";
import { PatientTopbar } from "./PatientTopbar";

interface PatientShellProps {
  children: React.ReactNode;
  fullName: string;
  email: string;
}

export function PatientShell({
  children,
  fullName,
  email,
}: PatientShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const firstName = fullName.trim().split(" ")[0] || "Patient";
  const initials = fullName
    .trim()
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "P";

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#eef8f6] via-[#f4fbfa] to-[#e6f5f2] p-3 sm:p-4">
      <div className="mx-auto flex max-w-7xl gap-4">
        <PatientSidebar
          fullName={fullName}
          email={email}
          initials={initials}
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <PatientTopbar
            firstName={firstName}
            initials={initials}
            onMenuClick={() => setMobileMenuOpen(true)}
          />

          <main className="flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}