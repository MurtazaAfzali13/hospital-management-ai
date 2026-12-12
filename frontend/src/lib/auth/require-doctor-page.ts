import "server-only";
import { redirect } from "next/navigation";
import { getDoctorAccess, type DoctorContext } from "@/lib/auth/require-doctor";

/**
 * For Server Components (layout + every doctor page). Layouts are not a security boundary
 * (they do not re-run on client navigation), so EVERY page calls this too — it is cached per request.
 *   no session  -> /login          logged in, not a doctor -> patient dashboard
 *   transient DB/network error -> throws (error.tsx), it must NOT bounce a real doctor to the patient area
 */
export async function requireDoctorPage(locale: string): Promise<DoctorContext> {
  const access = await getDoctorAccess();
  if (access.status === "unauthenticated") redirect(`/${locale}/login`);
  if (access.status === "not_doctor") redirect(`/${locale}/dashboard/patient`);
  if (access.status === "error") throw new Error("doctor lookup failed");
  return access;
}
