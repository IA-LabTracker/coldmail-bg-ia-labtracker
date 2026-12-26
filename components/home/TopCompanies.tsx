import { Panel, Section } from "@/components/shared/Page";
import { StatusDot } from "@/components/shared/StatusDot";
import { CompanyStats } from "@/lib/outreachStats";
import { temperature } from "@/lib/statusTone";

export function TopCompanies({ companies }: { companies: CompanyStats[] }) {
  if (companies.length === 0) return null;

  return (
    <Section title="Companies that reply most">
      <Panel>
        {companies.map((company) => (
          <div
            key={company.name}
            className="flex items-center justify-between gap-4 py-3 lg:py-2.5"
          >
            <span className="min-w-0">
              <span className="block truncate font-semibold lg:text-sm">{company.name}</span>
              <span className="text-[13px] text-muted-foreground">
                {company.replied} of {company.total} {company.total === 1 ? "lead" : "leads"}{" "}
                replied
              </span>
            </span>
            <StatusDot {...temperature(company.temperature)} className="shrink-0" />
          </div>
        ))}
      </Panel>
    </Section>
  );
}
