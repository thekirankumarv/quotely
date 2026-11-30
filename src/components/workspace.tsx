"use client";

import type { User } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from "react";
import { permissions, type Profile } from "@/lib/access";
import { getMyProfile, getTrialDocumentsLeft, listWorkspaces } from "@/lib/data";
import { supabase } from "@/lib/supabase/client";
import type { Workspace } from "@/lib/types";

const STORAGE_KEY = "quotely:workspace";

type WorkspaceState = {
  user: User;
  profile: Profile;
  can: ReturnType<typeof permissions>;
  trialLeft: number | null;
  refreshTrialLeft: () => void;
  workspaces: Workspace[];
  workspace: Workspace;
  select: (id: string) => void;
  replace: (workspace: Workspace) => void;
  add: (workspace: Workspace) => void;
};

const WorkspaceContext = createContext<WorkspaceState | null>(null);

export function useWorkspace() {
  const value = use(WorkspaceContext);
  if (!value) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return value;
}

function readStoredId() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function storeId(id: string) {
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {}
}

export function WorkspaceProvider({
  children,
  loading,
  onboarding,
  restricted,
}: {
  children: ReactNode;
  loading: ReactNode;
  onboarding: (props: { user: User; onCreated: (w: Workspace) => void }) => ReactNode;
  restricted: (props: { profile: Profile }) => ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [trialLeft, setTrialLeft] = useState<number | null>(null);
  const [workspaces, setWorkspaces] = useState<Workspace[] | null>(null);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await supabase().auth.getUser();
        if (!data.user) {
          router.replace("/login");
          return;
        }
        const me = await getMyProfile(data.user.id);
        const [rows, left] = permissions(me.status).useApp
          ? await Promise.all([listWorkspaces(), getTrialDocumentsLeft()])
          : [[], null];
        if (!active) return;
        setProfile(me);
        setTrialLeft(left);
        setUser(data.user);
        setWorkspaces(rows);
        const stored = readStoredId();
        setCurrentId(rows.find((w) => w.id === stored)?.id ?? rows[0]?.id ?? null);
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Could not load your workspace.");
      }
    })();
    return () => {
      active = false;
    };
  }, [router]);

  const refreshTrialLeft = useCallback(() => {
    getTrialDocumentsLeft()
      .then(setTrialLeft)
      .catch(() => {});
  }, []);

  const select = useCallback((id: string) => {
    storeId(id);
    setCurrentId(id);
  }, []);

  const replace = useCallback((w: Workspace) => {
    setWorkspaces((rows) => rows?.map((r) => (r.id === w.id ? w : r)) ?? [w]);
  }, []);

  const add = useCallback(
    (w: Workspace) => {
      setWorkspaces((rows) => [...(rows ?? []), w]);
      select(w.id);
    },
    [select],
  );

  if (error) {
    return (
      <div className="grid min-h-dvh place-items-center p-6 text-center">
        <div>
          <p className="font-semibold">Quotely couldn’t reach the database.</p>
          <p className="mt-1 text-sm text-ink-2">{error}</p>
          <button className="mt-4 text-sm font-medium text-blueprint" onClick={() => window.location.reload()}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!user || !workspaces || !profile) return loading;
  if (!permissions(profile.status).useApp) return restricted({ profile });

  const workspace = workspaces.find((w) => w.id === currentId);
  if (!workspace) return onboarding({ user, onCreated: add });

  const value = {
    user,
    profile,
    can: permissions(profile.status),
    trialLeft,
    refreshTrialLeft,
    workspaces,
    workspace,
    select,
    replace,
    add,
  };
  return <WorkspaceContext value={value}>{children}</WorkspaceContext>;
}
