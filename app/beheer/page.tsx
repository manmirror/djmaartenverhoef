import type { Metadata } from "next";

import Beheer from "./Beheer";

import "../home.css";
import "./beheer.css";

export const metadata: Metadata = {
  title: "Beheer — prijzen en offertes",
  robots: { index: false, follow: false },
};

// Hier vult Maarten de prijzen in en verstuurt hij offertes. Achter een code
// (BEHEER_CODE, of anders VERZOEKJES_CODE).
export default function BeheerPagina() {
  return (
    <div className="mf mf-admin">
      <main className="mf-wrap">
        <Beheer />
      </main>
    </div>
  );
}
