import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import Navbar from "../components/Navbar";
import CigaretteSeasonalNotice from "../components/CigaretteSeasonalNotice";
import { getCigaretteSnapshot, toPublicCigaretteState } from "../lib/cigaretteFeed";
import { VAPE_PAGE_PATH, isCigaretteCategory, isHiddenCigaretteItem } from "../lib/showCigarettes";
import Footer from "../components/Footer";
import LocalSeoMesh from "../components/LocalSeoMesh";
import SafeImage from "../components/SafeImage";
import { PATHS } from "../lib/organicPaths";
import { getItemPriceDisplay } from "../lib/itemPricing";
import { getWebMenuData } from "../lib/webMenu";
import {
  STORE,
  faqPageJsonLd,
  stringifyJsonLd,
} from "../lib/storeIdentity";
import styles from "../visit/visit.module.css";
import pageStyles from "./page.module.css";

const PAGE_URL = `${STORE.url}${PATHS.nativeCigarettesLp}`;

const NATIVE_CIG_FAQS = [
  {
    q: "Where along Eglinton West is the Native cigarettes shelf?",
    a: "It is inside the same First Nation Smoke walk-in at 1504 Eglinton Ave W, on the Little Jamaica and Fairbank frontage near Oakwood and Dufferin. Native cigarettes is the merchandise category name for that shelf when those packs are listed. Ask at the counter if a sleeve is hard to read.",
  },
  {
    q: "Does that merchandise label mean a second shop on this block?",
    a: "No. Native cigarettes names a merchandise category at the one 1504 door. The business name stays First Nation Smoke. This note does not describe ownership, a medical purpose, or another address.",
  },
  {
    q: "How can I see listed packs before I board the 32 Eglinton West bus?",
    a: "Open the cigarette category, then match the sleeve at the Little Jamaica counter. Names and carton notes change, so this page does not publish a fixed pack count or a fixed price. Call +1 289 819 5073 when one printed name is the only reason to leave Fairbank.",
  },
  {
    q: "Is the cigarette shelf on the same Open 24 Hours walk-in as the rest of 1504?",
    a: "Yes, while the homepage hours card still says Open 24 Hours. Adults 19+ need government photo ID. Night-time door notes sit on the 24-hour Eglinton West page. This URL only covers the cigarette category.",
  },
  {
    q: "Which cross-streets sit beside 1504 Eglinton Ave W for pack and carton pickup?",
    a: "The walk-in is at 1504 Eglinton Ave W, Toronto, ON M6E 2G5, on Eglinton West between Dufferin Street and Oakwood Avenue in Little Jamaica. Use /visit for curb and TTC notes, then match the live cigarette cards on this page before you leave Fairbank.",
  },
  {
    q: "Can adults 19+ collect cigarette packs and cartons at this Little Jamaica door after midnight?",
    a: "Yes. First Nation Smoke at 1504 is listed Open 24 Hours, 7 days a week. Adults 19+ need valid photo ID at the door. Night-time approach notes stay on the 24-hour Eglinton West page; this URL stays with the cigarette packs and cartons.",
  },
  {
    q: "Do pack and carton prices on this Eglinton West note stay fixed?",
    a: "No. Live stock and posted prices come from the store menu loader that also fills /items/cigarettes. A card on this page can change when the Little Jamaica shelf changes. Confirm the current figure on the product card or at the 1504 counter.",
  },
  {
    q: "Can I walk in, or ask about delivery, for cigarette packs and cartons from Eglinton West?",
    a: "Walk-in is the 1504 Eglinton Ave W counter between Dufferin and Oakwood. Delivery ordering on this site uses a separate 10am–10pm path; the dispatcher confirms whether an address can be served. Adults 19+ with valid photo ID. This page lists packs and cartons from the live cigarette menu.",
  },
];

export const metadata: Metadata = {
  title: {
    absolute: "Native Cigarettes on Eglinton West | First Nation Smoke",
  },
  description:
    "Native cigarettes are a merchandise category on the cigarette shelf at First Nation Smoke, 1504 Eglinton Ave W, Little Jamaica on Eglinton West. Adults 19+. Read the live cigarette cards before you ride the 32.",
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: "Native Cigarettes on Eglinton West",
    description:
      "Merchandise-category notes for the cigarette shelf at 1504 Eglinton Ave W in Little Jamaica. Adults 19+.",
    url: PAGE_URL,
  },
  robots: { index: true, follow: true },
};

export const dynamic = "force-dynamic";

export default async function NativeCigarettesEglintonWestPage() {
  const showCigarettes = toPublicCigaretteState(await getCigaretteSnapshot()).web;
  if (!showCigarettes) redirect(VAPE_PAGE_PATH);
  const { items: menuItems } = await getWebMenuData();
  const cigaretteItems = menuItems.filter(
    (item) => isCigaretteCategory(item.category) && !isHiddenCigaretteItem(item, showCigarettes),
  );
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Native Cigarettes on Eglinton West",
    url: PAGE_URL,
    description:
      "Merchandise-category notes for cigarettes at First Nation Smoke, 1504 Eglinton Ave W, on Eglinton West through Little Jamaica and Fairbank.",
    isPartOf: { "@id": `${STORE.url}/#cannabis-store` },
    about: { "@id": `${STORE.url}/#cannabis-store` },
    primaryImageOfPage: STORE.image,
  };

  return (
    <main className={styles.main}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: stringifyJsonLd(webPageSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: stringifyJsonLd(faqPageJsonLd(NATIVE_CIG_FAQS)),
        }}
      />
      <Navbar />
      <CigaretteSeasonalNotice sticky />

      <article className={`${styles.article} ${pageStyles.articleWide}`}>
        <p className={styles.eyebrow}>
          Cigarette category · Eglinton West / Little Jamaica / Fairbank ·
          Adults 19+
        </p>
        <h1 className={styles.h1}>Native Cigarettes on Eglinton West</h1>
        <p className={styles.lede}>
          The cigarette lane at First Nation Smoke is inside the walk-in at{" "}
          <strong>{STORE.addressLine}</strong>, on the Little Jamaica stretch
          of Eglinton West between the Oakwood and Dufferin corners. When the
          shelf lists them, Native cigarettes are a merchandise category on
          that lane — shelf wording only. Phone {STORE.phoneDisplay} and the
          Open 24 Hours card live on the{" "}
          <Link href="/#contact">homepage visit hub</Link>, next to the map
          pin for this Fairbank frontage.
        </p>

        <section className={styles.nap} aria-label="Store name, address, hours, and phone">
          <h2>1504 on the Little Jamaica frontage</h2>
          <p>
            <strong>{STORE.name}</strong>
            <br />
            {STORE.streetAddress}
            <br />
            {STORE.city}, {STORE.region} {STORE.postalCode}
            <br />
            Canada
          </p>
          <p>
            Phone:{" "}
            <a href={`tel:${STORE.phoneE164}`}>{STORE.phoneDisplay}</a>
            <br />
            Hours: {STORE.hoursDetail}
            <br />
            Corridor: {STORE.corridor}
          </p>
        </section>

        <section className={pageStyles.availability} aria-label="Packs and cartons availability">
          <h2>Packs &amp; Cartons Only</h2>
          <p>
            Cigarette sales at this 1504 Eglinton Ave W counter are packs and
            cartons only. Adults 19+ need valid photo ID. Live stock and
            pricing on this page update from the store menu that also fills{" "}
            <Link href={PATHS.itemsCigarettes}>/items/cigarettes</Link>.
          </p>
        </section>

        <section className={pageStyles.menuSection} aria-labelledby="live-cigarette-menu-heading">
          <h2 id="live-cigarette-menu-heading">
            Live Cigarette &amp; Native Smokes Menu — Eglinton West
          </h2>
          <p className={pageStyles.menuIntro}>
            These cards load the current CIGARETTE rows from the same live
            store menu used on the cigarette category. Open a card for the
            item page, or use the full shelf if a name is missing here.
          </p>
          {cigaretteItems.length > 0 ? (
            <div className={pageStyles.grid}>
              {cigaretteItems.map((item) => {
                const itemPrice = getItemPriceDisplay(item.price, item.sku);
                return (
                  <Link
                    key={item.sku}
                    href={`/item/${item.slug}`}
                    className={pageStyles.card}
                  >
                    <span className={pageStyles.cardMedia}>
                      {item.image ? (
                        <SafeImage
                          src={item.image}
                          alt={item.name}
                          loading="lazy"
                          className={pageStyles.cardImg}
                        />
                      ) : (
                        <span className={pageStyles.cardPlaceholder}>
                          {item.name[0]}
                        </span>
                      )}
                    </span>
                    <span className={pageStyles.cardBody}>
                      <span className={pageStyles.cardName}>{item.name}</span>
                      {itemPrice.display ? (
                        <span className={pageStyles.cardPrice}>{itemPrice.display}</span>
                      ) : (
                        <span className={pageStyles.cardPrice}>See live menu</span>
                      )}
                    </span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className={pageStyles.emptyState}>
              <h3>Live cigarette cards are empty right now</h3>
              <p>
                Open the current cigarette shelf at{" "}
                <Link href={PATHS.itemsCigarettes}>/items/cigarettes</Link> or
                call {STORE.phoneDisplay} before you travel to 1504 for one
                pack or carton.
              </p>
            </div>
          )}
        </section>

        <section>
          <h2>Merchandise category, nothing further</h2>
          <p>
            At civic 1504, “Native cigarettes” only names a merchandise
            category on the cigarette shelf, the same label already used
            beside the flower wall. The shop name remains First Nation Smoke.
            This Eglinton West note does not add an ownership story, a
            medical purpose, or a second door on Oakwood or Dufferin.
          </p>
          <p>
            Sleeves and carton notes move. A name you saw before the 32
            Eglinton West bus left Eglinton West Station can be off the rack
            by the time you reach Little Jamaica. Read the{" "}
            <Link href={PATHS.itemsCigarettes}>current cigarette category</Link>{" "}
            and compare the sleeve in your hand at the counter.
          </p>
        </section>

        <section>
          <h2>From the 32 bus to the cigarette cards</h2>
          <p>
            If the errand is a listed pack, start with this Little Jamaica
            note, then open{" "}
            <Link href={PATHS.itemsCigarettes}>/items/cigarettes</Link>. Call{" "}
            <a href={`tel:${STORE.phoneE164}`}>{STORE.phoneDisplay}</a> before
            you leave Fairbank when one printed name is the whole trip.
            Neighbourhood detail for this frontage stays here.
          </p>
          <p>
            Curb signs along Eglinton Avenue West, plus the Dufferin and
            Oakwood approaches, are written on{" "}
            <Link href={PATHS.visit}>/visit</Link>. After midnight, door
            notes move to the{" "}
            <Link href={PATHS.twentyFour}>24-hour Eglinton West</Link> page.
            The cigarette URL does not take over that job.
          </p>
        </section>

        <section>
          <h2>Same 1504 counter, other errands</h2>
          <p>
            Flower shoppers use the{" "}
            <Link href="/exotic-weed">exotic</Link>,{" "}
            <Link href="/premium-weed">premium</Link>,{" "}
            <Link href="/aaa-weed">AAA+</Link>,{" "}
            <Link href="/aa-weed">AA</Link>, and{" "}
            <Link href="/budget-weed">budget</Link> walls at this door.
            Separate Eglinton West notes cover the{" "}
            <Link href={PATHS.weedDispensaryLp}>weed dispensary</Link>,{" "}
            <Link href={PATHS.deliveryLp}>cannabis delivery</Link>, and{" "}
            <Link href={PATHS.nicotineVapeLp}>nicotine vapes</Link>. Nicotine
            cards themselves are filed at{" "}
            <Link href={PATHS.itemsVapes}>/items/vapes</Link>.
          </p>
        </section>

        <LocalSeoMesh currentPath={PATHS.nativeCigarettesLp} tone="light" />

        <div className={styles.mapWrap}>
          <iframe
            title="Map of First Nation Smoke at 1504 Eglinton Ave W, Toronto"
            src={STORE.mapEmbedUrl}
            className={styles.mapIframe}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
        <p className={styles.mapNote}>
          The frame marks 1504 on Eglinton Avenue West through Little
          Jamaica. For the phone line and the Open 24 Hours card, return to
          the homepage hub.
        </p>

        <section className={styles.faq}>
          <h2>Cigarette-shelf questions for this Little Jamaica door</h2>
          {NATIVE_CIG_FAQS.map((faq) => (
            <details key={faq.q}>
              <summary>{faq.q}</summary>
              <p>{faq.a}</p>
            </details>
          ))}
        </section>

        <p className={styles.ctaRow}>
          <Link href={PATHS.itemsCigarettes} className={styles.primary}>
            Current cigarette shelf
          </Link>
          <Link href={PATHS.twentyFour} className={styles.secondary}>
            Open now / 24-hour
          </Link>
          <Link href="/#contact" className={styles.secondary}>
            Homepage map &amp; hours
          </Link>
        </p>
      </article>

      <Footer />
    </main>
  );
}
