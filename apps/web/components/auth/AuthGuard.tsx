"use client";

import { useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";

type AuthGuardProps = {
  children: ReactNode;
};

type StoredUser = {
  id: string;
  email: string;
  role: string;
};

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("bolsa_token");
    const storedUser = localStorage.getItem("bolsa_user");

    if (!token || !storedUser) {
      router.replace("/auth/login");
      return;
    }

    try {
      const user = JSON.parse(storedUser) as StoredUser;

      if (user.role === "CANDIDATE") {
        router.replace("/portal/jobs");
        return;
      }

      if (user.role === "COMPANY") {
        router.replace("/company/dashboard");
        return;
      }

      if (!["ADMIN", "STAFF"].includes(user.role)) {
        router.replace("/auth/login");
      }
    } catch {
      localStorage.removeItem("bolsa_token");
      localStorage.removeItem("bolsa_user");
      router.replace("/auth/login");
    }
  }, [router]);

  return <>{children}</>;
}