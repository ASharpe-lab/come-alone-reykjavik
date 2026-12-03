"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { selectActiveDemoRole, type AccountRole } from "../VisitorLogin/demoSession";

export default function AccountHomeLink({ accountRole, className, children }: {
  accountRole?: AccountRole;
  className: string;
  children: ReactNode;
}) {
  return (
    <Link
      className={className}
      href="/"
      aria-label="KOMA home"
      onNavigate={accountRole ? () => selectActiveDemoRole(accountRole) : undefined}
    >
      {children}
    </Link>
  );
}
