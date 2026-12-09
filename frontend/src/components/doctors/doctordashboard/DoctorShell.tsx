"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { DoctorSidebar, type DoctorSidebarProfile } from "./DoctorSidebar";
import { DoctorTopbar } from "./DoctorTopbar";
import { X } from "lucide-react";

interface DoctorShellProps {
  doctor: DoctorSidebarProfile;
  children: React.ReactNode;
}

export function DoctorShell({ doctor, children }: DoctorShellProps) {
  const t = useTranslations("DoctorDashboard.topbar");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      {/* سایدبار دسکتاپ */}
      <div className="hidden lg:block lg:w-64 lg:shrink-0">
        <div className="fixed inset-y-0 start-0 z-40 w-64">
          <DoctorSidebar doctor={doctor} />
        </div>
      </div>

      {/* سایدبار موبایل (Drawer) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex h-full w-64 flex-col shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-3 end-3 z-20 rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20"
              aria-label={t("closeMenu")}
            >
              <X className="h-4 w-4" />
            </button>
            <DoctorSidebar
              doctor={doctor}
              onNavigate={() => setMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}

      {/* بدنه اصلی داشبورد */}
      <div className="flex min-w-0 flex-1 flex-col">
        <DoctorTopbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}