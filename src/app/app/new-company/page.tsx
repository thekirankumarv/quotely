"use client";

import { useRouter } from "next/navigation";
import { Onboarding } from "@/components/Onboarding";
import { useWorkspace } from "@/components/workspace";

export default function NewCompanyPage() {
  const { user, add } = useWorkspace();
  const router = useRouter();
  return (
    <div className="fixed inset-0 z-30 overflow-y-auto bg-canvas">
      <Onboarding
        user={user}
        onCreated={(w) => {
          add(w);
          router.replace("/app");
        }}
      />
    </div>
  );
}
