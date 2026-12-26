import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/Logo";

const CLAUSES = [
  { id: "acceptance", title: "Acceptance of terms" },
  { id: "definitions", title: "Definitions" },
  { id: "description", title: "Service description" },
  { id: "registration", title: "Registration and account" },
  { id: "permitted-use", title: "Permitted use" },
  { id: "restrictions", title: "Use restrictions" },
  { id: "connected-accounts", title: "Connected email accounts" },
  { id: "ip", title: "Intellectual property" },
  { id: "privacy", title: "Privacy and data protection" },
  { id: "availability", title: "Availability and warranties" },
  { id: "liability", title: "Limitation of liability" },
  { id: "indemnification", title: "Indemnification" },
  { id: "termination", title: "Termination" },
  { id: "changes", title: "Changes to the terms" },
  { id: "governing-law", title: "Governing law and jurisdiction" },
  { id: "general", title: "General provisions" },
];

/** Numbered by its place in `CLAUSES`. */
function Clause({ id, children }: { id: string; children: React.ReactNode }) {
  const index = CLAUSES.findIndex((clause) => clause.id === id);

  return (
    <section id={id} className="scroll-mt-6 space-y-3">
      <h2 className="text-lg font-semibold">
        {index + 1}. {CLAUSES[index].title}
      </h2>
      {children}
    </section>
  );
}

export default function TermsPage() {
  return (
    <div className="min-h-dvh bg-card">
      <main className="mx-auto max-w-2xl space-y-9 px-5 py-8 leading-relaxed lg:py-14">
        <header className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <Logo />
            <Link href="/login" className="py-2 text-sm font-semibold text-link hover:underline">
              Back to sign in
            </Link>
          </div>
          <div>
            <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.03em] lg:text-4xl">
              Terms of use
            </h1>
            <p className="mt-1.5 text-muted-foreground">
              Cold Email Pro. Version 1.0, updated February 20, 2026.
            </p>
          </div>
          <details className="group rounded-2xl bg-muted px-4">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
              Contents
              <ChevronDown className="h-4 w-4 text-muted-foreground group-open:rotate-180" />
            </summary>
            <ol className="pb-3">
              {CLAUSES.map((clause, i) => (
                <li key={clause.id}>
                  <a href={`#${clause.id}`} className="block py-3 text-sm hover:underline lg:py-2">
                    {i + 1}. {clause.title}
                  </a>
                </li>
              ))}
            </ol>
          </details>
        </header>

        <Clause id="acceptance">
          <p>
            By accessing or using Cold Email Pro (the &quot;Service&quot;), you agree to be
            bound by these Terms of Use (the &quot;Terms&quot;). If you do not agree with any
            part of these Terms, you may not access or use the Service. Continued use of the
            Service after any changes to these Terms constitutes your acceptance of those
            changes.
          </p>
        </Clause>

        <Clause id="definitions">
          <dl className="space-y-3">
            {[
              {
                term: "Service",
                desc: "The Cold Email Pro platform, including all features for sending emails, managing campaigns, importing contacts, and reporting.",
              },
              {
                term: "User",
                desc: "Any person or entity that accesses or uses the Service.",
              },
              {
                term: "Connected Account",
                desc: "A third-party email account linked to the Service for sending campaigns.",
              },
              {
                term: "Campaign",
                desc: "A set of emails configured to be sent automatically through the Service.",
              },
              {
                term: "Personal Data",
                desc: "Any information that identifies or can identify a natural person.",
              },
              {
                term: "User Content",
                desc: "All data, text, contact lists, and materials submitted by the User to the Service.",
              },
            ].map((item) => (
              <div key={item.term}>
                <dt className="font-semibold">{item.term}</dt>
                <dd>{item.desc}</dd>
              </div>
            ))}
          </dl>
        </Clause>

        <Clause id="description">
          <p>
            Cold Email Pro is a SaaS cold email automation platform that enables Users to
            create, manage, and send bulk email campaigns for commercial prospecting. The
            Service includes features such as contact list import, template creation, send
            scheduling, open and click tracking, and performance reporting.
          </p>
        </Clause>

        <Clause id="registration">
          <p>
            To use the Service, you must create an account by providing accurate and up-to-date
            information. You are responsible for keeping your access credentials confidential
            and for all activities that occur in your account. You agree to notify Cold Email
            Pro immediately of any unauthorized use of your account.
          </p>
        </Clause>

        <Clause id="permitted-use">
          <p>
            The Service must be used exclusively for legitimate B2B commercial prospecting. By
            using the Service, you agree that:
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            {[
              "You have an adequate legal basis to send emails to the recipients of your campaigns.",
              "Your emails will not contain illegal, fraudulent, misleading, defamatory, obscene, or otherwise objectionable content.",
              "You will not use the Service to send spam, phishing, or any kind of unsolicited email in violation of applicable laws.",
              "You will comply with all laws and regulations applicable to commercial email, including but not limited to: LGPD (Brazil), CAN-SPAM Act (USA), and GDPR (European Union).",
              "You will include a working opt-out mechanism in all emails sent through the Service.",
            ].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Clause>

        <Clause id="restrictions">
          <p>
            You agree <strong>NOT</strong> to:
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            {[
              "Resell, sublicense, or commercialize access to the Service or any data obtained through it.",
              "Reverse engineer, decompile, or attempt to extract the source code of the Service.",
              "Use the Service to send emails that infringe third-party intellectual property rights.",
              "Attempt to bypass any technical or security limitations of the Service.",
              "Use bots, scrapers, or other automated means to access the Service without authorization.",
              "Share access credentials with unauthorized third parties.",
              "Send emails with malicious content, viruses, or malware.",
            ].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Clause>

        <Clause id="connected-accounts">
          <p>
            By connecting third-party email accounts to the Service, you represent that you
            are authorized to use those accounts for sending commercial email. Cold Email Pro
            is not responsible for suspensions, blocks, or penalties applied by email
            providers due to use of your accounts through the Service. You are solely
            responsible for maintaining the reputation of your email accounts and domains.
          </p>
        </Clause>

        <Clause id="ip">
          <p>
            All content, design, source code, features, and technology of the Service are the
            exclusive property of Cold Email Pro and are protected by intellectual property
            laws. You retain all rights to the User Content submitted to the Service and grant
            Cold Email Pro a limited license to process that data solely for the purpose of
            providing the Service.
          </p>
        </Clause>

        <Clause id="privacy">
          <p>
            Cold Email Pro is committed to protecting your personal data in compliance with
            LGPD and other applicable laws. By using the Service, you consent to the
            collection and processing of data as described in our Privacy Policy. You are the
            controller of any third-party personal data you submit to the Service and are
            responsible for ensuring an adequate legal basis for that processing.
          </p>
        </Clause>

        <Clause id="availability">
          <p>
            The Service is provided &quot;AS IS&quot; and &quot;AS AVAILABLE&quot;. Cold Email
            Pro does not guarantee that the Service will be uninterrupted, error-free, or
            will meet all of your requirements. We do not guarantee specific email delivery
            rates, open rates, or that your emails will not be classified as spam by
            recipients&apos; email providers.
          </p>
        </Clause>

        <Clause id="liability">
          <p>
            To the maximum extent permitted by law, Cold Email Pro will not be liable for any
            indirect, incidental, special, consequential, or punitive damages, including loss
            of profits, data, business opportunities, or goodwill, resulting from your use or
            inability to use the Service. The total aggregate liability of Cold Email Pro is
            limited to the amount paid by the User in the 12 months preceding the event that
            gave rise to the claim.
          </p>
        </Clause>

        <Clause id="indemnification">
          <p>
            You agree to indemnify and hold harmless Cold Email Pro, its directors, employees,
            and partners from any claims, damages, losses, or expenses (including attorneys&apos;
            fees) arising from: (a) your use of the Service; (b) breach of these Terms; (c)
            infringement of third-party rights; or (d) the content of emails sent through the
            Service.
          </p>
        </Clause>

        <Clause id="termination">
          <p>
            Cold Email Pro reserves the right to suspend or terminate your account at any
            time, with or without prior notice, if you breach these Terms or use the Service
            in a way that could cause harm to Cold Email Pro or to third parties. You may
            terminate your account at any time by contacting our support. After termination,
            your data will be deleted within 30 days, except where retention is required by
            law.
          </p>
        </Clause>

        <Clause id="changes">
          <p>
            Cold Email Pro may modify these Terms at any time. Significant changes will be
            communicated by email or through an in-Service notification. Continued use of the
            Service after the changes are published constitutes your acceptance of the new
            Terms.
          </p>
        </Clause>

        <Clause id="governing-law">
          <p>
            These Terms are governed by and construed in accordance with the laws of the
            Federative Republic of Brazil. The courts of São Paulo/SP are elected as the
            competent venue to settle any disputes arising from these Terms, with express
            waiver of any other, however privileged it may be.
          </p>
        </Clause>

        <Clause id="general">
          <p>
            If any provision of these Terms is deemed invalid or unenforceable, the remaining
            provisions will remain in full force and effect. Failure by Cold Email Pro to
            exercise any right provided in these Terms does not constitute a waiver of that
            right. These Terms constitute the entire agreement between you and Cold Email Pro
            regarding use of the Service.
          </p>
        </Clause>

        <section className="border-t border-border pt-6">
          <h2 className="text-lg font-semibold">Questions?</h2>
          <p className="mt-1">
            Write to{" "}
            <a
              href="mailto:suporte@coldemailpro.com"
              className="font-semibold text-link hover:underline"
            >
              suporte@coldemailpro.com
            </a>
          </p>
        </section>
      </main>
    </div>
  );
}
