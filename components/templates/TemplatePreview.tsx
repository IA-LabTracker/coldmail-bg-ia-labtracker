"use client";

import { useMemo } from "react";

interface TemplatePreviewProps {
  html: string;
  subject?: string;
}

const DEMO_VARS: Record<string, string> = {
  company: "Acme Corp",
  lead_name: "Alex Doe",
  email: "alex@acme.com",
  region: "São Paulo",
  city: "São Paulo",
  industry: "SaaS",
  firstName: "Alex",
  lastName: "Doe",
  position: "Head of Growth",
};

function renderPreview(html: string): string {
  return html.replace(/\{\{(\w+)\}\}/g, (_, key) => DEMO_VARS[key] ?? `{{${key}}}`);
}

// The template is untrusted HTML. The iframe's empty `sandbox` is what keeps scripts in it
// from running, so it must never be rendered in the page itself.
function buildSrcDoc(html: string): string {
  const body = html || '<p style="color:#566074">Empty template</p>';
  return `<!doctype html>
<html><head>
  <meta charset="utf-8">
  <base target="_blank">
  <style>
    html,body{margin:0;padding:0;color:#0f1728;
      font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Inter,sans-serif;
      font-size:15px;line-height:1.55;}
    body{padding:16px;overflow-wrap:anywhere;}
    a{color:#3557d6;text-decoration:underline;}
    img{max-width:100%;height:auto;}
  </style>
</head>
<body>${body}</body></html>`;
}

/** The email as it arrives, with made-up values in place of the variables. */
export function TemplatePreview({ html, subject }: TemplatePreviewProps) {
  const srcDoc = useMemo(() => buildSrcDoc(renderPreview(html || "")), [html]);

  return (
    <div className="space-y-3">
      {subject && (
        <div>
          <p className="text-[13px] text-muted-foreground">Subject</p>
          <p className="font-semibold">{renderPreview(subject)}</p>
        </div>
      )}
      {/* White in both themes: emails are written for a white page. */}
      <iframe
        title="Template preview"
        sandbox=""
        srcDoc={srcDoc}
        className="h-72 w-full rounded-xl border border-border bg-white"
      />
    </div>
  );
}
