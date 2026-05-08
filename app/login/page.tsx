"use client";

import { Lock, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { BrandMark } from "@/components/BrandMark";
import { FormField } from "@/components/FormField";
import { HFButton } from "@/components/HFButton";
import { SegmentedControl } from "@/components/SegmentedControl";
import { ScreenShell } from "@/components/ScreenShell";
import { UserRole } from "@/types/domain";
import { useSessionStore } from "@/store/useSessionStore";

interface LoginFormValues {
  email: string;
  password: string;
}

const roles: Array<{ label: string; value: UserRole }> = [
  { label: "Admin", value: "admin" },
  { label: "Supervisor", value: "supervisor" },
  { label: "Ops", value: "operational" },
  { label: "Laundry", value: "laundry" },
];

export default function LoginPage() {
  const router = useRouter();
  const loading = useSessionStore((state) => state.loading);
  const loginAsRole = useSessionStore((state) => state.loginAsRole);
  const [selectedRole, setSelectedRole] = useState<UserRole>("operational");
  const { control, handleSubmit } = useForm<LoginFormValues>({
    defaultValues: {
      email: "operator@helloface.demo",
      password: "Password123!",
    },
  });

  const login = async (role: UserRole) => {
    await loginAsRole(role);
    router.replace("/dashboard");
  };

  return (
    <ScreenShell>
      <div className="mx-auto flex min-h-[calc(100dvh-3rem)] w-full max-w-md flex-col justify-between gap-6 py-2">
        <section className="rounded-[2rem] border border-white/70 bg-white/80 p-6 shadow-glass backdrop-blur">
          <BrandMark />
          <div className="mt-6 space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-muted">
                Mobile web access
              </p>
              <h1 className="text-3xl font-bold tracking-tight text-brand-text">
                Welcome back
              </h1>
              <p className="text-sm leading-6 text-brand-muted">
                Sign in quickly, or continue with a role-based demo to explore the full HelloFace workflow in the browser.
              </p>
            </div>
            <form className="space-y-4" onSubmit={handleSubmit(async () => login(selectedRole))}>
              <Controller
                control={control}
                name="email"
                render={({ field }) => (
                  <FormField
                    label="Email"
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="name@hospital.org"
                    icon={<Mail className="h-4 w-4" />}
                    type="email"
                  />
                )}
              />
              <Controller
                control={control}
                name="password"
                render={({ field }) => (
                  <FormField
                    label="Password"
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Enter your password"
                    icon={<Lock className="h-4 w-4" />}
                    type="password"
                  />
                )}
              />
              <div className="space-y-2">
                <p className="text-sm font-semibold text-brand-text">Demo role</p>
                <SegmentedControl options={roles} value={selectedRole} onChange={(value) => setSelectedRole(value as UserRole)} />
              </div>
              <HFButton label={loading ? "Signing in..." : "Continue securely"} type="submit" />
            </form>
            <button type="button" className="text-sm font-semibold text-brand-secondary">
              Forgot password? Placeholder for future backend recovery
            </button>
          </div>
        </section>

        <section className="space-y-3 rounded-[2rem] border border-brand-border bg-white p-5 shadow-soft">
          <h2 className="text-base font-semibold text-brand-text">Continue as demo user</h2>
          <div className="grid grid-cols-2 gap-3">
            {roles.map((role) => (
              <HFButton
                key={role.value}
                label={role.label}
                variant="secondary"
                onClick={() => login(role.value)}
              />
            ))}
          </div>
        </section>
      </div>
    </ScreenShell>
  );
}
