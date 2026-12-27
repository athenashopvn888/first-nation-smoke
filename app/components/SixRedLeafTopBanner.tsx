"use client";

import { usePathname } from "next/navigation";
import styles from "./SixRedLeafTopBanner.module.css";
import { useSixRedLeafBannerConfig } from "./useSixRedLeafBannerConfig";

const DESKTOP_SRC = "/images/sixredleaf-delivery-desktop.webp";
const MOBILE_SRC = "/images/sixredleaf-delivery-mobile.webp";
const IMAGE_ALT = "Native cigarette carton delivery Toronto - Six Red Leaf (Sponsored)";

function isTvBoardPath(pathname: string) {
  return (
    pathname === "/tv" ||
    pathname === "/tv2" ||
    pathname.startsWith("/tv/") ||
    pathname.startsWith("/tv2/")
  );
}

export default function SixRedLeafTopBanner() {
  const pathname = usePathname() || "";
  const srl = useSixRedLeafBannerConfig();
  if (isTvBoardPath(pathname) || !srl.visible) return null;

  return (
    <aside
      className={styles.banner}
      data-sixredleaf-top-banner=""
      aria-label="Sponsored SixRedLeaf delivery"
    >
      <a
        className={styles.link}
        href={srl.href}
        target="_blank"
        rel="sponsored noopener noreferrer"
      >
        <span className={styles.frame}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={styles.desktopImage}
            src={srl.desktopImage ?? DESKTOP_SRC}
            alt={IMAGE_ALT}
            width={1440}
            height={480}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={styles.mobileImage}
            src={srl.mobileImage ?? MOBILE_SRC}
            alt={IMAGE_ALT}
            width={800}
            height={800}
          />
        </span>
      </a>
    </aside>
  );
}
