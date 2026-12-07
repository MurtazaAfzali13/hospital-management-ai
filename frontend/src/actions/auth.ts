"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type UserRole = "patient" | "doctor" | "admin";

export interface AuthActionResult {
  error?: string;
  redirectTo?: string;
}

/**
 * ثبت‌نام کاربر جدید (نقش پیش‌فرض: patient)
 */
export async function registerAction(
  formData: FormData
): Promise<AuthActionResult | void> {
  const supabase = await createClient();

  const fullName = String(formData.get("full_name") || "").trim();
  const phone = String(formData.get("phone") || "").trim() || null;
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const locale = String(formData.get("locale") || "fa");

  if (!fullName || !email || password.length < 6) {
    return {
      error:
        locale === "fa"
          ? "لطفاً نام، ایمیل معتبر و رمز عبور حداقل ۶ کاراکتری وارد کنید."
          : "Please enter your name, a valid email, and a password of at least 6 characters.",
    };
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        phone,
        role: "patient",
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  // اطمینان از ذخیره کامل اطلاعات در جدول profiles (هماهنگ با تریگر دیتابیس)
  if (data.user) {
    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        id: data.user.id,
        full_name: fullName,
        phone,
        role: "patient",
      },
      { onConflict: "id" }
    );

    if (profileError) {
      return { error: profileError.message };
    }
  }

  // بستن سشن خودکار ساخته‌شده توسط signUp تا کاربر با لاگین واقعی وارد شود
  await supabase.auth.signOut();

  revalidatePath("/", "layout");
  redirect(`/${locale}/login?registered=1`);
}

/**
 * ورود کاربر و برگرداندن مسیر داشبورد مخصوص نقش او برای ناوبری سمت کلاینت
 */
export async function loginAction(
  formData: FormData
): Promise<AuthActionResult> {
  const supabase = await createClient();

  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const locale = String(formData.get("locale") || "fa");

  if (!email || !password) {
    return {
      error:
        locale === "fa"
          ? "لطفاً ایمیل و رمز عبور را وارد کنید."
          : "Please enter both email and password.",
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return {
      error:
        error?.message ??
        (locale === "fa" ? "ورود ناموفق بود." : "Login failed."),
    };
  }

  // خواندن نقش و وضعیت تکمیل پروفایل کاربر از جدول profiles
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, phone, tazkira_number")
    .eq("id", data.user.id)
    .single();

  const validRoles: UserRole[] = ["patient", "doctor", "admin"];
  const role: UserRole = validRoles.includes(profile?.role as UserRole)
    ? (profile?.role as UserRole)
    : "patient";

  revalidatePath("/", "layout");

  if (role === "patient") {
    const isProfileComplete = Boolean(
      profile?.phone?.trim() && profile?.tazkira_number?.trim()
    );
    return {
      redirectTo: isProfileComplete
        ? "/dashboard/patient"
        : "/dashboard/patient/profile",
    };
  }

  return { redirectTo: `/dashboard/${role}` };
}

/**
 * خروج کاربر از سیستم
 */
export async function logoutAction(locale: string = "fa"): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();

  revalidatePath("/", "layout");
  redirect(`/${locale}/login`);
}