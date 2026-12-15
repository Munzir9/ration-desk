import Link from "next/link";

/**
 * The small menu at the top of every screen.
 * Add a link here only when that page exists.
 */
export default function Menu() {
  return (
    <nav aria-label="Main">
      <p>
        <Link href="/">Home</Link>
        {" · "}
        <Link href="/families">Families</Link>
        {" · "}
        <Link href="/stock">Stock</Link>
        {" · "}
        <Link href="/distribution">Distribution</Link>
        {" · "}
        <Link href="/report">Report</Link>
      </p>
    </nav>
  );
}
