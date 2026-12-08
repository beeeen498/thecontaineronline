"use client";

import { CiFacebook } from "react-icons/ci";
import { FaXTwitter } from "react-icons/fa6";
import { FaWhatsapp } from "react-icons/fa";

// ─── ShareButtons ─────────────────────────────────────────────
// Share this page on WhatsApp, Facebook or X. Styles: ItemPage.scss.
const SITES = [
  { label: "Share on WhatsApp", Icon: FaWhatsapp, url: (u) => `https://api.whatsapp.com/send?text=${u}` },
  { label: "Share on Facebook", Icon: CiFacebook, url: (u) => `https://www.facebook.com/sharer/sharer.php?u=${u}` },
  { label: "Share on X", Icon: FaXTwitter, url: (u) => `https://twitter.com/intent/tweet?url=${u}` },
];

export default function ShareButtons() {
  return (
    <div className="item-page__share">
      {SITES.map(({ label, Icon, url }) => (
        <button
          key={label}
          className="item-page__share-icon"
          onClick={() => window.open(url(encodeURIComponent(window.location.href)), "_blank")}
          aria-label={label}
        >
          <Icon size={18} />
        </button>
      ))}
    </div>
  );
}
