"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ITEMS,
  ITEM_UNITS,
  createRationDesk,
  packageFor,
  type Item,
  type RationDesk,
} from "@/lib/ration-desk";
import Menu from "../menu";

// The one saved key for the whole project. The lib never sees this key.
const STORAGE_KEY = "ration-desk-data";

/** A blank number field becomes NaN, so the lib refuses it with its own message. */
function toNumber(value: string): number {
  return value.trim() === "" ? Number.NaN : Number(value);
}

export default function StockPage() {
  const [desk, setDesk] = useState<RationDesk | null>(null);
  const [stock, setStock] = useState<Record<Item, number> | null>(null);
  const [low, setLow] = useState<Item[]>([]);
  const [notice, setNotice] = useState<{ kind: "status" | "error"; text: string } | null>(null);
  const [item, setItem] = useState<Item>(ITEMS[0]);
  const [quantity, setQuantity] = useState("");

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
    show(loaded);
  }, []);

  /** The page shows what the lib says; it never works out the stock or the warning itself. */
  function show(current: RationDesk) {
    setStock(current.getStock());
    setLow(current.getLowStockItems());
  }

  function addStock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!desk) return;

    const result = desk.addStock(item, toNumber(quantity));

    if (!result.ok) {
      // One clear message from the lib, and nothing was added.
      setNotice({ kind: "error", text: result.error });
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
    show(desk);
    setNotice(null);
    setQuantity("");
  }

  // Both packages come from the lib, so the amounts are never typed twice.
  const small = packageFor(4);
  const large = packageFor(5);

  return (
    <main>
      <Menu />
      <h1>Stock</h1>

      <form onSubmit={addStock}>
        <p>
          <label htmlFor="item">Item</label>
          <br />
          <select
            id="item"
            name="item"
            value={item}
            onChange={(event) => setItem(event.target.value as Item)}
          >
            {ITEMS.map((name) => (
              <option key={name} value={name}>
                {name} ({ITEM_UNITS[name]})
              </option>
            ))}
          </select>
        </p>
        <p>
          <label htmlFor="quantity">Quantity</label>
          <br />
          <input
            id="quantity"
            name="quantity"
            type="number"
            step="any"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
          />
        </p>
        <p>
          <button type="submit" disabled={!desk}>
            Add stock
          </button>
        </p>
      </form>

      {notice ? <p role={notice.kind === "error" ? "alert" : "status"}>{notice.text}</p> : null}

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

      <h2>Packages</h2>
      <table>
        <thead>
          <tr>
            <th>Package</th>
            <th>Family size</th>
            {ITEMS.map((name) => (
              <th key={name}>{name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[small, large].map((pack) => (
            <tr key={pack.name}>
              <td>{pack.name}</td>
              <td>{pack.name === "Small" ? "1 to 4 members" : "5 or more members"}</td>
              {ITEMS.map((name) => (
                <td key={name}>
                  {pack.items[name]} {ITEM_UNITS[name]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
