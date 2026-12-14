import React from "react";
import { HospitalAuthLayout } from "@/components/auth/LampAuthLayout";

export default function AuthGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <HospitalAuthLayout>{children}</HospitalAuthLayout>;
}