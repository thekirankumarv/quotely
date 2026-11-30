"use client";

import { AccessScreen } from "@/components/AccessScreen";
import { AppShell } from "@/components/AppShell";
import { LogoMark } from "@/components/Logo";
import { Onboarding } from "@/components/Onboarding";
import { WorkspaceProvider } from "@/components/workspace";

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <WorkspaceProvider
      loading={
        <div className="grid min-h-dvh place-items-center">
          <div className="animate-pulse">
            <LogoMark size={36} />
          </div>
        </div>
      }
      onboarding={(props) => <Onboarding {...props} />}
      restricted={(props) => <AccessScreen {...props} />}
    >
      <AppShell>{children}</AppShell>
    </WorkspaceProvider>
  );
}
