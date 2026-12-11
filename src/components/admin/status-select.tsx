"use client";

import { useState } from "react";
import { leadStatusLabel } from "@/lib/format";
import { fieldClass } from "@/lib/ui";
import type { LeadStatus } from "@/lib/types";

const options: LeadStatus[] = ["new", "in_progress", "negotiating", "done"];

export function StatusSelect({
  id,
  status,
  action,
}: {
  id: string;
  status: LeadStatus;
  action: (id: string, status: LeadStatus) => Promise<void>;
}) {
  const [value, setValue] = useState(status);
  const [pending, setPending] = useState(false);

  return (
    <select
      className={fieldClass}
      value={value}
      disabled={pending}
      aria-label="Status do atendimento"
      onChange={async (event) => {
        const next = event.target.value as LeadStatus;
        setValue(next);
        setPending(true);
        await action(id, next);
        setPending(false);
      }}
    >
      {options.map((option) => (
        <option key={option} value={option}>{leadStatusLabel(option)}</option>
      ))}
    </select>
  );
}
