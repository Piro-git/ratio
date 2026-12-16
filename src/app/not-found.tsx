import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center py-24 text-center">
      <p className="num text-[13px] font-medium text-ink2">404</p>
      <h1 className="mt-1 text-[28px] font-bold">Nicht gefunden</h1>
      <p className="mt-2 max-w-md text-[15px] text-ink2">Diese Seite oder Aktie gibt es im Prototyp nicht. Das Demo-Universum umfasst 12 US-Aktien.</p>
      <Link href="/maerkte/screener" className="mt-6 inline-flex h-10 items-center rounded-full bg-blue px-5 text-[14px] font-medium text-white hover:brightness-110">
        Alle Aktien ansehen
      </Link>
    </div>
  );
}
