"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import {
    Home,
    Calendar,
    FileText,
    User,
    LogOut,
    Activity,
    X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

interface PatientSidebarProps {
    fullName: string;
    email: string;
    initials: string;
    isOpen?: boolean;
    onClose?: () => void;
}

export function PatientSidebar({
    fullName,
    email,
    initials,
    isOpen = false,
    onClose,
}: PatientSidebarProps) {
    const t = useTranslations("patientWorkspace");
    const locale = useLocale();
    const pathname = usePathname();
    const router = useRouter();

    const navItems = [
        {
            href: `/${locale}/dashboard/patient`,
            label: t("nav.home"),
            icon: Home,
            exact: true,
        },
        {
            href: `/${locale}/dashboard/patient/appointments`,
            label: t("nav.appointments"),
            icon: Calendar,
            exact: false,
        },
        {
            href: `/${locale}/dashboard/patient/medical-notes`,
            label: t("nav.medicalNotes"),
            icon: FileText,
            exact: false,
        },
        {
            href: `/${locale}/dashboard/patient/profile`,
            label: t("nav.profile"),
            icon: User,
            exact: false,
        },
    ];

    const handleSignOut = async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        router.push(`/${locale}/login`);
        router.refresh();
    };

    const sidebarContent = (
        <div className="flex h-full flex-col justify-between rounded-3xl bg-white p-5 shadow-sm border border-teal-100/60">
            {/* Top: Logo & Navigation */}
            <div>
                <div className="mb-6 flex items-center justify-between">
                    <Link
                        href={`/${locale}/dashboard/patient`}
                        className="flex items-center gap-3"
                    >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
                            <Activity className="h-5 w-5" />
                        </div>
                        <div>
                            <span className="text-lg font-bold tracking-tight text-slate-900">
                                ShifaClinic
                            </span>
                        </div>
                    </Link>
                    {onClose && (
                        <button
                            onClick={onClose}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
                            aria-label="Close menu"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    )}
                </div>

                <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {t("workspaceLabel")}
                </p>

                <nav className="space-y-1.5">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = item.exact
                            ? pathname === item.href
                            : pathname.startsWith(item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={onClose}
                                className={cn(
                                    "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all",
                                    isActive
                                        ? "bg-teal-600 text-white shadow-md shadow-teal-600/20"
                                        : "text-slate-600 hover:bg-teal-50/70 hover:text-teal-700"
                                )}
                            >
                                <Icon className="h-4 w-4 shrink-0" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* Bottom: User Profile Summary & Sign Out */}
            <div className="mt-6 space-y-2 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-3 rounded-2xl bg-slate-50/80 p-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-100 text-xs font-bold text-teal-800">
                        {initials}
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800">
                            {fullName}
                        </p>
                        <p className="truncate text-xs text-slate-500">{email}</p>
                    </div>
                </div>

                <button
                    onClick={handleSignOut}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200/80 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                >
                    <LogOut className="h-4 w-4" />
                    <span>{t("signOut")}</span>
                </button>
            </div>
        </div>
    );

    return (
        <>
            {/* Desktop Sidebar */}
            <aside className="hidden w-72 shrink-0 lg:block xl:w-80">
                <div className="sticky top-4 h-[calc(100vh-2rem)]">
                    {sidebarContent}
                </div>
            </aside>

            {/* Mobile Drawer */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
                        onClick={onClose}
                    />
                    <div className="relative z-10 h-full w-72 p-3">{sidebarContent}</div>
                </div>
            )}
        </>
    );
}