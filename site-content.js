/* ==========================================================================
   MIRZA CLOTHS — EDITABLE SITE CONTENT
   Edit the two lists below, then re-upload this file. Nothing else needs changing.

   PRICING  -> shows a "starting from" table in the Pricing section.
               Leave the list empty ([]) and the table stays hidden.
   REVIEWS  -> shows a Customer Reviews section.
               Leave the list empty ([]) and the whole section stays hidden.

   IMPORTANT: Only add prices you will honour and reviews written by real
   customers who agreed to have them shown (consumer-protection rules in India
   prohibit fake or misleading reviews). Do not invent or paraphrase them.
   ========================================================================== */

window.MIRZA_PRICING = [
  // { garment: "T-shirt",  from: "₹___", note: "Plain, your cloth" },
  // { garment: "Shirt",    from: "₹___", note: "Full sleeve" },
  // { garment: "Kurta",    from: "₹___", note: "" },
  // { garment: "Jacket",   from: "₹___", note: "Lining extra" },
];

window.MIRZA_REVIEWS = [
  // { name: "Customer name", place: "City", garment: "Kurta", text: "Exactly what they wrote.", date: "Nov 2026" },
];

/* ---------- rendering (no need to edit below) ---------- */
(function () {
  function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  const prices = Array.isArray(window.MIRZA_PRICING) ? window.MIRZA_PRICING.filter(p => p && p.garment && p.from) : [];
  const host = document.getElementById("priceTableHost");
  if (host && prices.length) {
    const table = el("table", "price-table");
    const cap = el("caption", "sr-only", "Starting prices by garment");
    const head = el("thead"); const hr = el("tr");
    ["Garment", "Starting from", "Notes"].forEach(h => hr.appendChild(el("th", null, h)));
    head.appendChild(hr); table.append(cap, head);
    const body = el("tbody");
    prices.forEach(p => {
      const r = el("tr");
      r.appendChild(el("td", null, p.garment));
      r.appendChild(el("td", "price-from", p.from));
      r.appendChild(el("td", "price-note", p.note || ""));
      body.appendChild(r);
    });
    table.appendChild(body);
    host.appendChild(table);
    host.appendChild(el("p", "price-disclaimer", "Starting prices are indicative. Your final price is confirmed on WhatsApp before your order is accepted."));
    host.hidden = false;
    document.getElementById("pricing")?.classList.add("has-table");
  }

  const reviews = Array.isArray(window.MIRZA_REVIEWS) ? window.MIRZA_REVIEWS.filter(r => r && r.name && r.text) : [];
  const section = document.getElementById("reviews"), grid = document.getElementById("reviewGrid");
  if (section && grid && reviews.length) {
    reviews.forEach(r => {
      const card = el("figure", "review-card");
      card.appendChild(el("blockquote", null, r.text));
      const meta = [r.name, r.place].filter(Boolean).join(", ");
      const cap = el("figcaption");
      cap.appendChild(el("strong", null, meta));
      const sub = [r.garment, r.date].filter(Boolean).join(" · ");
      if (sub) cap.appendChild(el("span", null, sub));
      card.appendChild(cap);
      grid.appendChild(card);
    });
    section.hidden = false;
    const nav = document.getElementById("mainNav");
    if (nav && !nav.querySelector('a[href="#reviews"]')) {
      const a = el("a", null, "Reviews"); a.href = "#reviews";
      const ref = nav.querySelector('a[href="#my-order"]'); nav.insertBefore(a, ref);
    }
  }
})();
