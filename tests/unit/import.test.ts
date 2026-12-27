import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import { parseImportFile } from "@/lib/importParser";

const csv = (...lines: string[]) => new File([lines.join("\n")], "leads.csv", { type: "text/csv" });

const RAW = "Company Name,Normalized URL,Use Work Email,Email,Full Name,Industry,Use City,Use State";
const TREATED =
  "company,email,region,industry,keywords,status,campaign_name,lead_name,phone,city,state,address";

const importOne = async (line: string, header = RAW) => {
  const result = await parseImportFile(csv(header, line));
  return { ...result, row: result.rows[0] };
};

describe("a list straight from the lead search", () => {
  it("uses the site as the company and prefers the work email", async () => {
    const { row, validations } = await importOne(
      'Acme Roofing,https://www.acme.com/about,ANA@acme.com,ana@gmail.com,Ana Lima,Roofing,Austin,TX',
    );

    expect(row).toMatchObject({
      company: "acme.com",
      email: "ana@acme.com",
      lead_name: "Ana Lima",
      status: "researched",
      keywords: ["roofing services", "roof repair"],
      google_maps_url: "https://www.google.com/maps/search/Austin%2C+TX",
    });
    expect(validations).toEqual([]);
  });

  it("falls back to the other email", async () => {
    const { row } = await importOne("Acme,acme.com,,ana@gmail.com,Ana,Roofing,,");
    expect(row.email).toBe("ana@gmail.com");
  });

  it("drops the rows without a company and says how many", async () => {
    const result = await parseImportFile(
      csv(RAW, "Acme,acme.com,ana@acme.com,,Ana,,,", ",other.com,bia@other.com,,Bia,,,"),
    );
    expect(result).toMatchObject({ totalRawRows: 2, filteredOutRows: 1 });
    expect(result.rows).toHaveLength(1);
  });

  it.each([
    ["Recruiting", "recruiting services"],
    ["Aerospace", "aerospace services"],
    ["Commercial Roofing", "roofing services"],
    ["IT", "IT support"],
    ["Day Spa", "spa services"],
  ])("finds keywords for the industry %s", async (industry, keyword) => {
    const { row } = await importOne(`Acme,acme.com,ana@acme.com,,Ana,${industry},,`);
    expect(row.keywords[0]).toBe(keyword);
  });
});

describe("a list that was already cleaned", () => {
  it("keeps its columns, whatever the case of their names", async () => {
    const { row } = await importOne(
      `Acme,ana@acme.com,Texas,Roofing,"roofs, gutters",replied,Roofers TX,Ana,555,Austin,TX,1 Main St`,
      TREATED.toUpperCase(),
    );
    expect(row).toMatchObject({
      company: "Acme",
      region: "Texas",
      keywords: ["roofs", "gutters"],
      status: "replied",
      campaign_name: "Roofers TX",
    });
  });

  it("treats an unknown status as a new lead, and N/A as empty", async () => {
    const { row } = await importOne("Acme,ana@acme.com,,N/A,,winning,null,Ana,#N/A,,,", TREATED);
    expect(row).toMatchObject({ status: "researched", industry: "", campaign_name: "", phone: "" });
  });
});

describe("a bad email address", () => {
  it("is an error when it can't be right, and a warning when it is missing", async () => {
    const result = await parseImportFile(
      csv(RAW, "Acme,acme.com,not-an-email,,Ana,,,", "Beta,beta.com,,,Bia,,,"),
    );
    expect(result.rows.map((row) => row.email)).toEqual(["", ""]);
    expect(result.validations).toMatchObject([
      { rowIndex: 0, field: "email", severity: "error" },
      { rowIndex: 1, field: "email", severity: "warning" },
    ]);
  });

  it("can't add headers to the message that is sent later", async () => {
    const { row } = await importOne('Acme,acme.com,"ana@acme.com\nBcc: spy@evil.example",,Ana,,,');
    expect(row.email).toBe("");
  });
});

describe("the file", () => {
  it("can be an Excel one", async () => {
    const sheet = XLSX.utils.json_to_sheet([
      { "Company Name": "Acme", "Normalized URL": "acme.com", Email: "ana@acme.com" },
    ]);
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet);
    const bytes: ArrayBuffer = XLSX.write(book, { type: "array", bookType: "xlsx" });

    const { rows } = await parseImportFile(new File([bytes], "leads.xlsx"));
    expect(rows).toMatchObject([{ company: "acme.com", email: "ana@acme.com" }]);
  });

  it("can't be larger than 50 MB", async () => {
    const file = csv(RAW);
    Object.defineProperty(file, "size", { value: 51 * 1024 * 1024 });
    await expect(parseImportFile(file)).rejects.toThrow("too large");
  });

  it("is refused above 100,000 rows, instead of losing the last ones in silence", async () => {
    const rows = Array.from({ length: 100_001 }, () => "Acme");
    await expect(parseImportFile(csv("Company Name", ...rows))).rejects.toThrow("more than 100,000 rows");
  }, 30_000);
});
