"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ITEMS,
  ITEM_UNITS,
  createRationDesk,
  maskCnic,
  packageFor,
  type Item,
  type RationDesk,
} from "@/lib/ration-desk";
import Menu from "../menu";

// The one saved key for the whole project. The lib never sees this key.
const STORAGE_KEY = "ration-desk-data";

type Slip = {
  slip: string;
  name: string;
  cnic: string;
  area: string;
  date: string;
  packageName: string;
  items: Record<Item, number>;
  collectedBy: string;
};

/** Today's date in the local calendar as YYYY-MM-DD, for the date box default. */
function todayString(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export default function DistributionPage() {
  const [desk, setDesk] = useState<RationDesk | null>(null);
  const [stock, setStock] = useState<Record<Item, number> | null>(null);
  const [low, setLow] = useState<Item[]>([]);
  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState("");
  const [collectedBy, setCollectedBy] = useState("");
  const [slip, setSlip] = useState<Slip | null>(null);
  const [refusal, setRefusal] = useState<string | null>(null);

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
    setDate(todayString());
    show(loaded);
  }, []);

  /** The page shows what the lib says; it never works out the stock or the warning itself. */
  function show(current: RationDesk) {
    setStock(current.getStock());
    setLow(current.getLowStockItems());
  }

  function giveRation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!desk) return;

    const result =
      collectedBy === ""
        ? desk.distribute(cnic, date)
        : desk.distribute(cnic, date, collectedBy);
    show(desk);

    if (!result.ok) {
      // One clear reason from the lib, and nothing was saved.
      setSlip(null);
      setRefusal(result.error);
      return;
    }

    const family = desk.getFamily(cnic);
    if (!family) return;

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
    setSlip({
      slip: result.slip,
      name: family.name,
      cnic: maskCnic(cnic),
      area: family.area,
      date,
      packageName: packageFor(family.members).name,
      items: result.package,
      collectedBy: result.collectedBy,
    });
    setRefusal(null);
    setCnic("");
    setCollectedBy("");
  }

  return (
    <main>
      <Menu />
      <h1>Distribution</h1>

      <form onSubmit={giveRation}>
        <p>
          <label htmlFor="cnic">CNIC</label>
          <br />
          <input
            id="cnic"
            name="cnic"
            type="text"
            placeholder="42101-1234567-1"
            value={cnic}
            onChange={(event) => setCnic(event.target.value)}
          />
        </p>
        <p>
          <label htmlFor="date">Date</label>
          <br />
          <input
            id="date"
            name="date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </p>
        <p>
          <label htmlFor="collectedBy">Collected by</label>
          <br />
          <input
            id="collectedBy"
            name="collectedBy"
            type="text"
            value={collectedBy}
            onChange={(event) => setCollectedBy(event.target.value)}
          />
        </p>
        <p>
          <button type="submit" disabled={!desk}>
            Give ration
          </button>
        </p>
      </form>

      {refusal ? <p role="alert">{refusal}</p> : null}

      {slip ? (
        <section aria-label="Ration slip">
          <h2>Ration slip</h2>
          <p>
            <strong>Slip number:</strong> {slip.slip}
          </p>
          <p>
            <strong>Name:</strong> {slip.name}
          </p>
          <p>
            <strong>Collected by:</strong> {slip.collectedBy}
          </p>
          <p>
            <strong>CNIC:</strong> {slip.cnic}
          </p>
          <p>
            <strong>Area:</strong> {slip.area}
          </p>
          <p>
            <strong>Date:</strong> {slip.date}
          </p>
          <p>
            <strong>Package:</strong> {slip.packageName}
          </p>
          <ul>
            {ITEMS.map((item) => (
              <li key={item}>
                {item}: {slip.items[item]} {ITEM_UNITS[item]}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {low.length > 0 ? <p role="alert">Low stock: {low.join(", ")}</p> : null}

      <h2>In the store</h2>
      {stock ? (
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Quantity</th>
              <th>Unit</th>
            </tr>
          </thead>
          <tbody>
            {ITEMS.map((name) => (
              <tr key={name}>
                <td>{name}</td>
                <td>{stock[name]}</td>
                <td>{ITEM_UNITS[name]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </main>
  );
}
