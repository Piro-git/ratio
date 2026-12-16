import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center py-24 text-center">
      <p className="text-[13px] font-semibold uppercase tracking-wide text-ink2">404</p>
      <h1 className="mt-1 text-[34px] font-bold">Nicht gefunden</h1>
      <p className="mt-2 max-w-md text-[15px] text-ink2">
        Diese Seite oder Aktie gibt es im Prototyp nicht. Das Demo-Universum umfasst 12 US-Aktien.
      </p>
      <Link href="/entdecken" className="mt-6 rounded-full bg-blue px-5 py-2.5 text-[15px] font-semibold text-white">
        Aktien entdecken
      </Link>
    </div>
  );
}
