"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { DoctorSidebar, type DoctorSidebarProfile } from "./DoctorSidebar";
import { DoctorTopbar } from "./DoctorTopbar";
import { MobileDrawer } from "./MobileDrawer"

export const MOBILE_DRAWER_ID = "doctor-mobile-drawer";

interface DoctorShellProps {
  doctor: DoctorSidebarProfile;
  serverNow: string;
  children: React.ReactNode;
}

export function DoctorShell({ doctor, serverNow, children }: DoctorShellProps) {
  const t = useTranslations("DoctorDashboard.topbar");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      {/* desktop sidebar */}
      <div className="hidden lg:block lg:w-64 lg:shrink-0">
        <div className="fixed inset-y-0 start-0 z-40 w-64">
          <DoctorSidebar doctor={doctor} />
        </div>
      </div>

      {/* mobile drawer: a real modal dialog (focus trap, Escape, scroll lock, focus restore) */}
      <MobileDrawer
        id={MOBILE_DRAWER_ID}
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        closeLabel={t("closeMenu")}
        label={t("openMenu")}
      >
        <DoctorSidebar doctor={doctor} onNavigate={() => setMobileMenuOpen(false)} />
      </MobileDrawer>

      <div className="flex min-w-0 flex-1 flex-col">
        <DoctorTopbar onOpenMobileMenu={() => setMobileMenuOpen(true)} menuOpen={mobileMenuOpen} menuControlsId={MOBILE_DRAWER_ID} serverNow={serverNow} />
        <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
