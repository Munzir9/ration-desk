"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AREAS,
  createRationDesk,
  maskCnic,
  type Family,
  type RationDesk,
  type Status,
} from "@/lib/ration-desk";
import Menu from "../menu";

// The one saved key for the whole project. The lib never sees this key.
const STORAGE_KEY = "ration-desk-data";

type SavedData = { families?: Family[] };

type FormState = {
  name: string;
  cnic: string;
  phone: string;
  area: string;
  members: string;
  income: string;
};

const emptyForm: FormState = {
  name: "",
  cnic: "",
  phone: "",
  area: AREAS[0],
  members: "",
  income: "",
};

function savedFamilies(desk: RationDesk): Family[] {
  const data = desk.getData() as SavedData | undefined;
  return data?.families ?? [];
}

/** A blank number field becomes NaN, so the lib refuses it with its own message. */
function toNumber(value: string): number {
  return value.trim() === "" ? Number.NaN : Number(value);
}

function statusLabel(status: Status): string {
  return status === "not_eligible" ? "not eligible" : status;
}

export default function FamiliesPage() {
  const [desk, setDesk] = useState<RationDesk | null>(null);
  const [families, setFamilies] = useState<Family[]>([]);
  const [notice, setNotice] = useState<{ kind: "status" | "error"; text: string } | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);

  useEffect(() => {
    let saved: unknown;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      saved = raw ? JSON.parse(raw) : undefined;
    } catch {
      saved = undefined;
    }
    const loaded = createRationDesk(saved);
    setDesk(loaded);
    setFamilies(savedFamilies(loaded));
  }, []);

  function change(field: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!desk) return;

    const result = desk.registerFamily({
      name: form.name,
      cnic: form.cnic,
      phone: form.phone,
      area: form.area,
      members: toNumber(form.members),
      income: toNumber(form.income),
    });

    if (!result.ok) {
      // One clear message from the lib, and nothing was saved.
      setNotice({ kind: "error", text: result.error });
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
    setFamilies(savedFamilies(desk));
    setNotice({ kind: "status", text: `Status: ${statusLabel(result.status)}` });
    setForm({ ...emptyForm });
  }

  return (
    <main>
      <Menu />
      <h1>Families</h1>

      <form onSubmit={register}>
        <p>
          <label htmlFor="name">Name</label>
          <br />
          <input
            id="name"
            name="name"
            type="text"
            value={form.name}
            onChange={(event) => change("name", event.target.value)}
          />
        </p>
        <p>
          <label htmlFor="cnic">CNIC</label>
          <br />
          <input
            id="cnic"
            name="cnic"
            type="text"
            placeholder="42101-1234567-1"
            value={form.cnic}
            onChange={(event) => change("cnic", event.target.value)}
          />
        </p>
        <p>
          <label htmlFor="phone">Phone</label>
          <br />
          <input
            id="phone"
            name="phone"
            type="text"
            placeholder="03001234567"
            value={form.phone}
            onChange={(event) => change("phone", event.target.value)}
          />
        </p>
        <p>
          <label htmlFor="area">Area</label>
          <br />
          <select
            id="area"
            name="area"
            value={form.area}
            onChange={(event) => change("area", event.target.value)}
          >
            {AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </p>
        <p>
          <label htmlFor="members">Members</label>
          <br />
          <input
            id="members"
            name="members"
            type="number"
            value={form.members}
            onChange={(event) => change("members", event.target.value)}
          />
        </p>
        <p>
          <label htmlFor="income">Monthly income (Rs)</label>
          <br />
          <input
            id="income"
            name="income"
            type="number"
            value={form.income}
            onChange={(event) => change("income", event.target.value)}
          />
        </p>
        <p>
          <button type="submit" disabled={!desk}>
            Register
          </button>
        </p>
      </form>

      {notice ? (
        <p role={notice.kind === "error" ? "alert" : "status"}>{notice.text}</p>
      ) : null}

      <h2>Registered families</h2>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>CNIC</th>
            <th>Area</th>
            <th>Members</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {families.map((family) => (
            <tr key={family.cnic}>
              <td>{family.name}</td>
              <td>{maskCnic(family.cnic)}</td>
              <td>{family.area}</td>
              <td>{family.members}</td>
              <td>{statusLabel(family.status)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
