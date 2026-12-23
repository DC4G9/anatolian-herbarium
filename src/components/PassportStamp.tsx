import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { plants, type Lang } from "@/lib/atlas";
import { addStamp, loadPassport, savePassport } from "@/lib/passport";

/** Stamps the passport when a plant page opens and says so for a few seconds. */
export function PassportStamp({ id, scanned, lang }: { id: string; scanned: boolean; lang: Lang }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const old = loadPassport(), next = addStamp(old, id, Date.now(), scanned);
    if (next === old) { setCount(0); return; }
    savePassport(next); setCount(Object.keys(next.stamps).length);
    const timer = setTimeout(() => setCount(0), 5000);
    return () => clearTimeout(timer);
  }, [id, scanned]);
  const en = lang === "en";
  return (
    <div role="status" className="stamp-toast-wrap">
      {count > 0 && <Link to="/pasaport" className="stamp-toast"><span className="stamp-ink" aria-hidden="true">✓</span><span><b>{en ? "Stamped in your passport" : "Pasaportuna damgalandı"}</b><small>{count}/{plants.length} {en ? "plants · open passport" : "bitki · pasaportu aç"}</small></span></Link>}
    </div>
  );
}
