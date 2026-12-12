import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/careers/apply" },
  title: { absolute: "Apply for a Job | Ikad Hotels Careers" },
  description: "Apply for a front desk, housekeeping, security or kitchen job at Ikad Hotels in Victoria Island or Yaba, Lagos.",
};

export default function ApplyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
