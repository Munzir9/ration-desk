"use client";

import { useEffect, useState } from "react";
import {
  AREAS,
  ITEMS,
  ITEM_UNITS,
  createRationDesk,
  maskCnic,
  reportCsv,
  type MonthlyReport,
  type RationDesk,
} from "@/lib/ration-desk";
import Menu from "../menu";

// The one saved key for the whole project. The lib never sees this key.
const STORAGE_KEY = "ration-desk-data";

/** This month in the local calendar as YYYY-MM, for the month box default. */
function currentMonthString(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${now.getFullYear()}-${month}`;
}

export default function ReportPage() {
  const [desk, setDesk] = useState<RationDesk | null>(null);
  const [month, setMonth] = useState("");
  const [report, setReport] = useState<MonthlyReport | null>(null);

  useEffect(() => {
    let saved: unknown;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      saved = raw ? JSON.parse(raw) : undefined;
    } catch {
      saved = undefined;
    }
    const loaded = createRationDesk(saved);
    const initialMonth = currentMonthString();
    setDesk(loaded);
    setMonth(initialMonth);
    setReport(loaded.getMonthlyReport(initialMonth));
  }, []);

  /** The page shows what the lib says; it never works out the report itself. */
  function changeMonth(value: string) {
    setMonth(value);
    setReport(desk && value ? desk.getMonthlyReport(value) : null);
  }

  /** The CSV text comes from the lib; the page only starts the browser download. */
  function downloadCsv() {
    if (!desk || !month) return;
    const csv = reportCsv(desk, month);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `report-${month}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <main>
      <Menu />
      <h1>Monthly report</h1>

      <p>
        <label htmlFor="month">Month</label>
        <br />
        <input
          id="month"
          name="month"
          type="month"
          value={month}
          onChange={(event) => changeMonth(event.target.value)}
          disabled={!desk}
        />
      </p>

      {desk && report ? (
        <>
          <h2>Families served</h2>
          <p>{report.familiesServed}</p>

          <h2>Families by area</h2>
          <table>
            <thead>
              <tr>
                <th>Area</th>
                <th>Families served</th>
              </tr>
            </thead>
            <tbody>
              {AREAS.map((area) => (
                <tr key={area}>
                  <td>{area}</td>
                  <td>{report.byArea[area]}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>Stock used</h2>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Amount</th>
                <th>Unit</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((item) => (
                <tr key={item}>
                  <td>{item}</td>
                  <td>{report.stockUsed[item]}</td>
                  <td>{ITEM_UNITS[item]}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>Eligible families not served</h2>
          {report.notServed.length > 0 ? (
            <ul>
              {report.notServed.map((cnic) => {
                const family = desk.getFamily(cnic);
                if (!family) return null;
                return (
                  <li key={cnic}>
                    {family.name} — {maskCnic(cnic)}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p>None</p>
          )}

          <p>
            <button type="button" onClick={downloadCsv} disabled={!month}>
              Download CSV
            </button>
          </p>
        </>
      ) : null}
    </main>
  );
}
