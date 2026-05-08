import { HFCard } from "@/components/HFCard";
import { ScreenShell } from "@/components/ScreenShell";

const sections = [
  { title: "Usage instructions", description: "Shift-friendly product handling, fit checks, and safe reuse reminders." },
  { title: "Cleaning guidance", description: "Validated wash workflow, drying, and decontamination placeholders." },
  { title: "Safety guidance", description: "Quarantine rationale, release rules, and escalation criteria." },
  { title: "Manuals", description: "Future PDF and SOP document links for staff and public access." },
  { title: "FAQs", description: "Quick answers for operational teams, supervisors, and procurement." },
  { title: "Training snippets", description: "Short future micro-learning cards for first-time staff onboarding." },
];

export default function SopPage() {
  return (
    <ScreenShell title="SOPs and guidance" subtitle="Fast operational guidance for use, cleaning, inspection, filter service, and escalation.">
      <div className="space-y-4">
        {sections.map((section) => (
          <HFCard key={section.title} title={section.title} subtitle={section.description}>
            <p className="text-sm leading-6 text-brand-text">
              Placeholder content area designed for later CMS or backend document integration, with the current layout optimised for quick mobile reading during shifts.
            </p>
          </HFCard>
        ))}
      </div>
    </ScreenShell>
  );
}
