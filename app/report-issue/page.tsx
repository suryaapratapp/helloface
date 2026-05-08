"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";

import { EmptyState } from "@/components/EmptyState";
import { FormField } from "@/components/FormField";
import { HFButton } from "@/components/HFButton";
import { HFCard } from "@/components/HFCard";
import { ScreenShell } from "@/components/ScreenShell";
import { SegmentedControl } from "@/components/SegmentedControl";
import { useAssetStore } from "@/store/useAssetStore";
import { useSessionStore } from "@/store/useSessionStore";

interface IssueForm {
  itemId: string;
  issueType: string;
  severity: string;
  description: string;
  reporterType: string;
  contactDetails: string;
}

export default function ReportIssuePage() {
  const router = useRouter();
  const user = useSessionStore((state) => state.user);
  const submitIssue = useAssetStore((state) => state.submitIssue);
  const [submitted, setSubmitted] = useState(false);
  const { control, handleSubmit, setValue } = useForm<IssueForm>({
    defaultValues: {
      itemId: "",
      issueType: "Damage",
      severity: "warning",
      description: "",
      reporterType: user ? "staff" : "public",
      contactDetails: user?.email ?? "",
    },
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const itemId = params.get("itemId");
    const reporterType = params.get("reporterType");
    if (itemId) setValue("itemId", itemId);
    if (reporterType) setValue("reporterType", reporterType);
  }, [setValue]);

  const onSubmit = handleSubmit(async (values) => {
    await submitIssue({
      itemId: values.itemId,
      issueType: values.issueType,
      severity: values.severity as "critical" | "warning" | "info",
      description: values.description,
      reporterType: values.reporterType as "staff" | "public",
      contactDetails: values.contactDetails,
      photos: [],
    });
    setSubmitted(true);
  });

  if (submitted) {
    return (
      <ScreenShell title="Issue submitted" subtitle="Thanks for flagging this safely and quickly.">
        <EmptyState title="Report received" description="A follow-up workflow can now route this issue to supervisors, procurement, or sustainability teams." />
        <HFButton label="Return" onClick={() => router.back()} className="max-w-xs" />
      </ScreenShell>
    );
  }

  return (
    <ScreenShell title="Report issue or damage" subtitle="Simple, reassuring reporting for staff and public users.">
      <HFCard title="Issue details" subtitle="Only the essentials are required">
        <form className="space-y-4" onSubmit={onSubmit}>
          <Controller control={control} name="itemId" render={({ field }) => <FormField label="Item ID" value={field.value} onChange={field.onChange} placeholder="VISION-055" />} />
          <Controller control={control} name="issueType" render={({ field }) => <FormField label="Issue type" value={field.value} onChange={field.onChange} placeholder="Damage, contamination concern, label issue..." />} />
          <div className="space-y-2">
            <p className="text-sm font-semibold text-brand-text">Severity</p>
            <Controller
              control={control}
              name="severity"
              render={({ field }) => (
                <SegmentedControl
                  options={[
                    { label: "Critical", value: "critical" },
                    { label: "Warning", value: "warning" },
                    { label: "Info", value: "info" },
                  ]}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-semibold text-brand-text">Reporter type</p>
            <Controller
              control={control}
              name="reporterType"
              render={({ field }) => (
                <SegmentedControl
                  options={[
                    { label: "Staff", value: "staff" },
                    { label: "Public", value: "public" },
                  ]}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
          <Controller control={control} name="description" render={({ field }) => <FormField label="Description" value={field.value} onChange={field.onChange} placeholder="Describe what happened and any safety concerns" multiline />} />
          <Controller control={control} name="contactDetails" render={({ field }) => <FormField label="Contact details (optional)" value={field.value} onChange={field.onChange} placeholder="Email or phone for follow-up" />} />
          <HFCard title="Add photos" subtitle="Placeholder for camera or gallery upload in a later backend phase">
            <p className="text-sm text-brand-text">Photo upload UI placeholder</p>
          </HFCard>
          <HFButton label="Submit report" type="submit" />
        </form>
      </HFCard>
    </ScreenShell>
  );
}
