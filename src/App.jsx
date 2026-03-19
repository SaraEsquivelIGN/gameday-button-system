import { useState, useMemo } from "react";
import { SCREENSHOTS } from "./screenshots.js";

// Screenshot mapping: CTA id -> screenshot key(s) + highlight description
const SCREENSHOT_MAP = {
  "cta-01": { imgs: ["nav_home", "nav_services", "nav_treatment", "nav_blog", "nav_about", "nav_medical"], note: "Nav Bar CTA adapts to page context: Light on dark hero pages (Services, About, Blog), Dark on light pages (Medical Board), Tertiary on Treatment pages (where START YOUR TREATMENT NEARBY is the primary action). On Homepage, CTA moves into the nav bar on scrolling past the hero section." },
  "cta-02": { imgs: ["ba_home_hero", "ba_home_about", "ba_blog_banner", "ba_blog_sidebar", "ba_medical_board"], note: "Primary Dark on light backgrounds (Homepage hero, Why Men Choose Gameday, Medical Board). Light variant used in banners with dark backgrounds (Blog banner, Blog sidebar widget) for contrast and legibility." },
  "cta-03": { imgs: ["fync_map", "fync_treatment", "fync_about_timeline", "fync_about_footer"], note: "Always Light mode. Appears on dark backgrounds: Homepage map, Treatment expert section, About timeline, About/Footer banner." },
  "cta-04": { imgs: ["styn_hero", "styn_mid"], note: "Always Dark mode. Treatment Hero and mid-page (below What is [Treatment]?). Also used as mobile sticky CTA." },
  "cta-05": { imgs: ["bat_blog_index", "bat_blog_article"], note: "Always Light mode on banner images. Blog Index mid-page banner and Blog Article in-article banner." },
  "cta-06": { imgs: ["syj_3steps", "syj_blog"], note: "Homepage 3 Steps section (Primary Dark, changed from Tertiary). Blog Article banner (Light on dark image)." },
  "cta-07": { imgs: ["st_homepage", "st_services", "st_services_mobile", "st_treatment_mobile"], note: "Always Dark. Desktop: hover-triggered on cards. Mobile: always displayed. Applied on Homepage carousel, Services catalog, Treatment related solutions." },
  "cta-08": { imgs: ["eat_homepage", "eat_treatment", "eat_blog"], note: "Always Tertiary Soft/Medium. Homepage carousel, Treatment other solutions, Blog page. Redirects to Services." },
  "cta-09": { imgs: ["sc_list", "sc_popup"], note: "Outlined on list cards (light bg), Light on map popup cards (dark bg). Paired with BOOK APPOINTMENT on Location Finder." },
  "cta-10": { imgs: ["herway"], note: "Primary Dark with arrow. Homepage only. Links to herwayhealth.com (sister brand, external)." },
  "cta-11": { imgs: ["momb_homepage", "momb_about"], note: "Secondary Outlined. Adapts text color to background: dark text on Homepage (light bg), light text on About (dark bg)." },
  "cta-12": { imgs: ["instagram"], note: "Tertiary outlined. Homepage, Services, Treatments. Social proof reinforcement via UGC video content." },
  "cta-13": { imgs: ["ra_homepage", "ra_blog_index", "ra_related"], note: "Tertiary Ghost (underlined). Homepage blog carousel, Blog Index cards, Blog Article related articles." },
  "cta-14": { imgs: ["apply_now"], note: "Tertiary Ghost with arrow. Careers page job listing cards only." },
  "cta-15": { imgs: ["connect"], note: "Primary Light on dark LinkedIn banner. Careers page only." },
  "cta-16": { imgs: ["learn_about"], note: "Primary Light on dark About Gameday section. Careers page only." },
  "cta-17": { imgs: ["meet_pro"], note: "Tertiary Ghost (underlined). Medical Board page, Our Professionals section." },
};

const BRAND = {
  dark: "#202020",
  darkAlt: "#2a2a2a",
  accent: "#202020",
  accentLight: "#F2F1EF",
  surface: "#EBEAE8",
  surfaceAlt: "#DDDAD8",
  surfaceLight: "#F2F1EF",
  text: "#202020",
  textMuted: "#6b6966",
  white: "#ffffff",
  red: "#d94f4f",
  green: "#3a8a5c",
  orange: "#d48a29",
  yellow: "#f0c940",
  yellowLight: "#fef9e7",
  inProgress: "#F2F1EF",
  inProgressText: "#A3A19F",
  btnLightBg: "#F2F1EF",
  btnDarkBg: "#202020",
  btnOutline: "#202020",
  btnTertiaryBg: "#DDDAD8",
  btnTertiaryOutline: "#A3A19F",
  btnLabel: "#202020",
};

const HIERARCHY_CONFIG = {
  PRIMARY: { color: BRAND.btnDarkBg, bg: BRAND.btnDarkBg, textColor: "#ffffff", label: "Primary", style: "Filled", variant: "Primary Filled (adapts to section contrast)" },
  "PRIMARY_LIGHT": { color: BRAND.btnDarkBg, bg: BRAND.btnLightBg, textColor: BRAND.btnLabel, label: "Primary", style: "Filled", variant: "Primary Filled (adapts to section contrast)" },
  SECONDARY: { color: BRAND.btnOutline, bg: "transparent", textColor: BRAND.btnLabel, label: "Secondary", style: "Outlined", variant: "Outlined / Transparent (adapts to background)" },
  TERTIARY: { color: BRAND.btnLabel, bg: "transparent", textColor: BRAND.btnLabel, label: "Tertiary", style: "Ghost", variant: "Ghost / Underlined" },
  "TERTIARY_SOFT": { color: BRAND.btnLabel, bg: BRAND.btnTertiaryBg, textColor: BRAND.btnLabel, label: "Tertiary", style: "Soft", variant: "Soft / Medium (#DDDAD8)" },
  NAV: { color: BRAND.btnDarkBg, bg: "#ffffff", textColor: BRAND.btnLabel, label: "Nav CTA", style: "Adapts", variant: "Adapts to page context (filled, contrast-dependent)" },
};

const STATUS_CONFIG = {
  LIVE: { color: BRAND.green, bg: "#e8f5e9", label: "Live" },
  PENDING: { color: BRAND.orange, bg: "#fff3e0", label: "Pending Dev" },
  FLAGGED: { color: BRAND.red, bg: "#fdeaea", label: "Flagged" },
  "A/B_CANDIDATE": { color: "#6b46c1", bg: "#f3e8ff", label: "A/B Candidate" },
};

const PAGES_CONFIRMED = [
  "Homepage",
  "Services",
  "Treatment",
  "Blog Index",
  "Blog Article",
  "About",
  "Careers",
  "Medical Board",
  "Doctor Bio",
];

const PAGES_INFERRED = [
  "FAQ",
  "Location Finder",
  "Nav (Global)",
  "Footer (Global)",
  "Cookie Banner",
];

const PAGES = ["All Pages", ...PAGES_CONFIRMED, ...PAGES_INFERRED];

const ctaData = [
  // CONVERSION CTAs (PRIMARY)
  {
    id: "cta-01",
    label: "BOOK A FREE APPOINTMENT",
    hierarchy: "NAV",
    variants: [
      { hierarchy: "PRIMARY_LIGHT", desc: "Filled on dark hero pages (Services, About) - adapts for contrast" },
      { hierarchy: "PRIMARY", desc: "Filled on light pages (Medical Board) - adapts for contrast" },
      { hierarchy: "TERTIARY_SOFT", desc: "Drops to Tertiary on Treatment pages (primary action is START YOUR TREATMENT NEARBY)" },
    ],
    page: "Nav Bar (Global)",
    section: "Top Navigation Bar - appears after scroll on all pages",
    destination: "Location Finder",
    rationale: "The north star CTA of the Gameday ecosystem. Appears in the nav bar after users scroll past the hero section. Adapts color to the page background: Light mode on dark hero pages (Services, About), Dark mode on light pages (Medical Board), and drops to Tertiary on Treatment pages where START YOUR TREATMENT NEARBY is the primary action.",
    status: "LIVE",
    postHogEvent: "TBD - pending event taxonomy",
    hasFree: true,
    notes: "Color adapts to page context. On Treatment pages, hierarchy drops to Tertiary because the primary conversion action is START YOUR TREATMENT NEARBY. Label must remain identical across all variants for clean PostHog attribution. Label updated to BOOK A FREE APPOINTMENT to reflect that the initial consultation is free.",
  },
  {
    id: "cta-02",
    label: "BOOK A FREE APPOINTMENT",
    hierarchy: "PRIMARY",
    variants: [
      { hierarchy: "PRIMARY", desc: "Filled - adapts to section contrast. Most pages: dark on light bg. Banners with dark images (Blog sidebar, Doctor Bio): light for legibility." },
    ],
    page: "Multiple",
    section: "Hero sections, comparison modules, banners, profile pages, Location Finder cards",
    destination: "Location Finder",
    rationale: "The north star CTA of the Gameday ecosystem. While appointments can't be booked directly from the Corporate site, this label represents the desired visitor path. Prioritized as the primary CTA over FIND YOUR NEAREST CLINIC (which is more technically accurate). Post-launch measurement will determine which label performs best.",
    status: "LIVE",
    postHogEvent: "TBD - pending event taxonomy",
    hasFree: true,
    notes: "Primary Dark on most pages: Homepage 'Why Men Choose Gameday', Treatment mid-page, Blog banner, Medical Board 'Why Our Board Matters'. Light variant used in banners with dark image backgrounds (Blog Article sidebar widget, Doctor Bio 'Setting the Standard') for contrast and legibility. Also paired with SEE CLINIC on Location Finder cards. Label updated to BOOK A FREE APPOINTMENT to reflect that the initial consultation is free. Coexists with cta-01 (Nav CTA) - same label, different hierarchy and context.",
  },
  {
    id: "cta-03",
    label: "FIND YOUR NEAREST CLINIC",
    hierarchy: "PRIMARY",
    variants: [
      { hierarchy: "PRIMARY_LIGHT", desc: "Filled - always on dark backgrounds, light variant for contrast." },
    ],
    page: "Multiple",
    section: "Map sections, expert sections, timeline, footer/about banners",
    destination: "Location Finder",
    rationale: "Standardized 'find clinic' label. Technically more accurate than BOOK AN APPOINTMENT for Corporate (since it leads to the Location Finder), but used as secondary CTA in most contexts. One of the most direct entry points to the Location Finder.",
    status: "LIVE",
    postHogEvent: "TBD - pending event taxonomy",
    hasFree: false,
    notes: "Always Light mode (always on dark backgrounds). Applied on: Homepage Map section ('400+ Clinics'), Treatment 'Talk to a Men's Health Expert' section, About 'From One Clinic to a Nationwide Movement' timeline, About/Footer 'Ready to Take the First Step?' banner. MUST REPLACE all legacy variants: 'FIND A GAMEDAY CLINIC NEAR YOU', 'FIND A GAMEDAY NEAR YOU', 'FIND THE NEAREST GAMEDAY CLINIC'.",
  },
  {
    id: "cta-04",
    label: "START YOUR TREATMENT NEARBY",
    hierarchy: "PRIMARY",
    variants: [
      { hierarchy: "PRIMARY", desc: "Filled - always on light backgrounds." },
    ],
    page: "Treatment",
    section: "Hero, mid-page (below 'What is [Treatment]?'), mobile sticky",
    destination: "Location Finder",
    rationale: "REPLACES 'START TREATMENT' as the main CTA for all Treatment Pages. More accurate because it leads users to the Location Finder. 'NEARBY' reinforces the in-person visit requirement. On Treatment pages, this is the primary action, which causes the nav bar's BOOK A FREE APPOINTMENT to drop to tertiary hierarchy.",
    status: "LIVE",
    postHogEvent: "TBD - pending event taxonomy",
    hasFree: false,
    notes: "Always Dark mode. Applied on Treatment Hero (above the fold), Treatment mid-page (below educational content), mobile sticky CTA. Consistent label across all positions within the Treatment template. Post-launch: update any remaining references of 'START TREATMENT'.",
  },
  {
    id: "cta-05",
    label: "BOOK A FREE APPOINTMENT TODAY",
    hierarchy: "PRIMARY",
    variants: [
      { hierarchy: "PRIMARY_LIGHT", desc: "Filled - always on banner images (dark bg), light for contrast." },
    ],
    page: "Multiple",
    section: "Blog banners, in-article CTAs",
    destination: "Location Finder",
    rationale: "Urgency variant of BOOK A FREE APPOINTMENT. 'TODAY' adds time pressure for users engaged with content, functioning as an urgency trigger during reading that reinforces immediate action at the moment of intent.",
    status: "LIVE",
    postHogEvent: "TBD - pending event taxonomy",
    hasFree: true,
    notes: "Always Light mode (on banner images). Applied on: Blog Index mid-page banner ('Start Improving Your Sexual Wellness'), Blog Article in-article banner (below headline 'START IMPROVING YOUR TESTOSTERONE HEALTH'). Banner headline is fixed to Testosterone (core business). Must appear in ALL US + CA articles, positioned after X paragraphs so there's always a CTA at hand while reading. Label updated to BOOK A FREE APPOINTMENT TODAY to reflect that the initial consultation is free.",
    flagNote: "Post-launch A/B candidate: measure whether 'TODAY' suffix improves conversion during reading sessions without degrading lead quality. Test: BOOK A FREE APPOINTMENT TODAY vs BOOK A FREE APPOINTMENT - isolating the TODAY variable with FREE constant in both variants. Blog Index banner pending dev implementation for mid-March launch.",
  },
  {
    id: "cta-06",
    label: "START YOUR JOURNEY TODAY",
    hierarchy: "PRIMARY",
    variants: [
      { hierarchy: "PRIMARY", desc: "Filled - adapts to section contrast. 3 Steps module: dark. Blog Article banner: light on dark image." },
    ],
    page: "Multiple",
    section: "Homepage 3 Steps module, blog article banners",
    destination: "Location Finder",
    rationale: "Aspirational label for mid-funnel users. 'Journey' frames the experience as ongoing, not a single transaction. 'TODAY' adds urgency. Positioned after social proof or educational content to leverage trust momentum.",
    status: "LIVE",
    postHogEvent: "TBD - pending event taxonomy",
    hasFree: false,
    notes: "Homepage 3 Steps section ('Start Feeling Like Yourself Again - In 3 Simple Steps'): Primary Dark. Changed from Tertiary to Primary Dark for stronger conversion weight. Blog Article banner ('Trusted by Thousands, Rated 4.9'): Light mode on dark image. REPLACES legacy 'START YOUR JOURNEY NOW' (NOW changed to TODAY). Applies to any page showing the 3 Steps module.",
    flagNote: "3 Steps module is a key conversion module that needs content adjustments post-launch. CTA upgraded from Tertiary to Primary Dark (pending dev implementation).",
  },

  // NAVIGATION CTAs (SECONDARY)
  {
    id: "cta-07",
    label: "SEE TREATMENT",
    variants: [
      { hierarchy: "PRIMARY", desc: "Filled - always dark (100% black for best contrast on product cards)." },
    ],
    hierarchy: "PRIMARY",
    page: "Multiple",
    section: "Treatment cards, carousels, Services page",
    destination: "Treatment Page (specific)",
    rationale: "Always Primary Dark (100% black for best contrast). One of the two most important entry points to Treatment pages. Desktop: hover-triggered on product cards. Mobile: always displayed (no hover possible).",
    status: "LIVE",
    postHogEvent: "TBD - pending event taxonomy",
    hasFree: false,
    notes: "Always Dark mode. Applied on: Homepage Top 10 treatments carousel, Services page catalog (hover Desktop, static Mobile), Treatment page 'Other Solutions' carousel, and any carousel displaying treatments. Key entry point to Treatment pages.",
    flagNote: "Post-launch A/B candidate: test Primary (Filled Dark) vs Secondary (Outlined) to measure impact on click-through to Treatment pages.",
  },
  {
    id: "cta-08",
    label: "EXPLORE ALL TREATMENTS",
    variants: [
      { hierarchy: "TERTIARY_SOFT", desc: "Soft - always #DDDAD8 fill with #A3A19F outline." },
    ],
    hierarchy: "TERTIARY_SOFT",
    page: "Multiple",
    section: "Above treatment carousels",
    destination: "Services Page",
    rationale: "Always Tertiary Soft/Medium. Redirects to Services page. Accompanies SEE TREATMENT in carousels as a 'see all' navigation action.",
    status: "LIVE",
    postHogEvent: "TBD - pending event taxonomy",
    hasFree: false,
    notes: "Always Tertiary Soft/Medium. Applied on: Homepage treatments carousel, Treatment page 'Other Solutions' carousel, Blog page (redirects to service category matching blog content). Always redirects to Services page.",
  },
  {
    id: "cta-09",
    label: "SEE CLINIC",
    variants: [
      { hierarchy: "SECONDARY", desc: "Outlined/Transparent - adapts to background color automatically." },
    ],
    hierarchy: "SECONDARY",
    page: "Location Finder",
    section: "Clinic result cards (list view + map popup)",
    destination: "Clinic Homepage",
    rationale: "Secondary action on clinic cards. Paired with BOOK APPOINTMENT (Primary) on each card. For users who want more information about a specific clinic before committing to book.",
    status: "LIVE",
    postHogEvent: "TBD - pending event taxonomy",
    hasFree: false,
    notes: "Two visual contexts: Outlined on list result cards (light background), Light on map popup cards (dark background). Always paired with BOOK APPOINTMENT. Redirects to the individual Clinic Homepage.",
  },
  {
    id: "cta-10",
    label: "GO TO HERWAY \u2192",
    hierarchy: "PRIMARY",
    page: "Homepage",
    section: "HerWay banner ('Looking for Women's Treatments?')",
    destination: "herwayhealth.com (external)",
    rationale: "Cross-brand navigation to HerWay, Gameday's sister brand for women's health and hormones. Arrow indicates external navigation.",
    status: "LIVE",
    postHogEvent: "TBD - pending event taxonomy",
    hasFree: false,
    notes: "Primary Dark with arrow. Homepage only. External link opens herwayhealth.com in new tab.",
  },
  {
    id: "cta-11",
    label: "MEET OUR MEDICAL BOARD",
    variants: [
      { hierarchy: "SECONDARY", desc: "Outlined/Transparent - adapts to background color automatically." },
    ],
    hierarchy: "SECONDARY",
    page: "Multiple",
    section: "Medical Board carousel sections",
    destination: "Medical Board Page",
    rationale: "Trust-building navigation. Secondary (outlined/transparent) so it adapts to the background: dark text on light backgrounds (Homepage), light text on dark backgrounds (About page).",
    status: "LIVE",
    postHogEvent: "TBD - pending event taxonomy",
    hasFree: false,
    notes: "Secondary Outlined. Applied on: Homepage 'Built by Specialists' section, About page medical board carousel. Being outlined, text color adapts to background automatically. MUST REPLACE legacy variant 'VIEW MEDICAL BOARD'.",
  },
  {
    id: "cta-12",
    label: "FOLLOW US ON INSTAGRAM",
    hierarchy: "TERTIARY_SOFT",
    page: "Multiple",
    section: "Instagram UGC module ('See the Results for Yourself')",
    destination: "Instagram profile (external)",
    rationale: "Social proof reinforcement through UGC video content on Instagram. Tertiary (outlined) to keep focus on conversion CTAs. Applies to any page with the Instagram module.",
    status: "LIVE",
    postHogEvent: "TBD - pending event taxonomy",
    hasFree: false,
    notes: "Tertiary outlined. Applied on: Homepage, Services, Treatments, and any page showing the Instagram module. Redirects to Instagram.",
    flagNote: "Post-launch A/B candidate: test Instagram vs TikTok redirection. Strong ad performance and growing audience on TikTok may outperform Instagram for social proof.",
  },

  // CONTENT CTAs (TERTIARY)
  {
    id: "cta-13",
    label: "READ ARTICLE",
    hierarchy: "TERTIARY",
    page: "Multiple",
    section: "Blog article cards in carousels and grids",
    destination: "Blog Article Page (specific)",
    rationale: "Content navigation. Tertiary/ghost (underlined) because it's the expected default action. Minimal visual weight ensures conversion CTAs remain dominant.",
    status: "LIVE",
    postHogEvent: "TBD - pending event taxonomy",
    hasFree: false,
    notes: "Tertiary Ghost (underlined). Applied on: Homepage blog carousel, Blog Index article cards, Blog Article 'Related Articles' carousel, and anywhere blog article redirection is needed.",
  },
  {
    id: "cta-14",
    label: "APPLY NOW \u2192",
    hierarchy: "TERTIARY",
    page: "Careers",
    section: "Job listing cards",
    destination: "Job application page (specific vacancy)",
    rationale: "Tertiary because it's outside the patient conversion funnel entirely. Targets job applicants, not patients.",
    status: "LIVE",
    postHogEvent: "TBD - pending event taxonomy",
    hasFree: false,
    notes: "Tertiary Ghost (underlined) with arrow. Careers page only. Each card links to a specific job vacancy.",
  },
  {
    id: "cta-15",
    label: "CONNECT WITH US",
    hierarchy: "PRIMARY",
    page: "Careers",
    section: "'Connect on LinkedIn' banner",
    destination: "linkedin.com/company/gameday-mens-health/ (external)",
    rationale: "Softer, relationship-oriented label for the Careers context. Primary Light because it appears on a dark image banner for contrast.",
    status: "LIVE",
    postHogEvent: "TBD - pending event taxonomy",
    hasFree: false,
    notes: "Primary Light on dark banner. Careers page only. Redirects to Gameday's LinkedIn company page.",
    flagNote: "Evaluate adding CONNECT WITH US to the About page post-launch.",
  },
  {
    id: "cta-16",
    label: "LEARN ABOUT US",
    hierarchy: "PRIMARY",
    page: "Careers",
    section: "'About Gameday' dark-background section",
    destination: "About Page",
    rationale: "Primary Light for contrast on the dark About Gameday section. Informational navigation for non-patient audiences exploring the brand.",
    status: "LIVE",
    postHogEvent: "TBD - pending event taxonomy",
    hasFree: false,
    notes: "Primary Light on dark background. Careers page only. Redirects to About page.",
  },
  {
    id: "cta-17",
    label: "MEET PROFESSIONAL",
    hierarchy: "TERTIARY",
    page: "Medical Board",
    section: "Our Professionals - doctor cards",
    destination: "Doctor Bio Page (specific)",
    rationale: "Tertiary/ghost keeps the page focused on credibility browsing rather than hard conversion. Users on this page are building trust, not ready to book yet.",
    status: "LIVE",
    postHogEvent: "TBD - pending event taxonomy",
    hasFree: false,
    notes: "Tertiary Ghost (underlined). Medical Board page only. Each card links to the corresponding professional's bio page.",
  },

];

// ─── Pill Component ───
function Pill({ label, color, bg }) {
  return (
    <span
      style={{
        display: "inline-block",
        padding: "3px 10px",
        borderRadius: "100px",
        fontSize: "11px",
        fontWeight: 600,
        letterSpacing: "0.02em",
        color: color,
        backgroundColor: bg,
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </span>
  );
}

// ─── CTA Button Preview ───
function CTAPreview({ label, hierarchy }) {
  const config = HIERARCHY_CONFIG[hierarchy] || HIERARCHY_CONFIG["PRIMARY"];
  const isOutlined = hierarchy === "SECONDARY";
  const isGhost = hierarchy === "TERTIARY";
  const isSoft = hierarchy === "TERTIARY_SOFT";
  const isNav = hierarchy === "NAV";
  const isLightPrimary = hierarchy === "PRIMARY_LIGHT";

  let bg = config.bg;
  let border = "none";
  let textDeco = "none";
  let pad = "6px 14px";
  let radius = "100px";
  let textCol = config.textColor;

  if (isOutlined) {
    bg = "transparent";
    border = `1.5px solid ${BRAND.btnOutline}`;
    textCol = BRAND.btnLabel;
  } else if (isGhost) {
    bg = "transparent";
    textDeco = "underline";
    pad = "4px 0";
    radius = "0";
    textCol = BRAND.btnLabel;
  } else if (isSoft) {
    bg = BRAND.btnTertiaryBg;
    border = `1px solid ${BRAND.btnTertiaryOutline}`;
    textCol = BRAND.btnLabel;
  } else if (isNav || isLightPrimary) {
    bg = BRAND.btnLightBg;
    border = `1.5px solid ${BRAND.btnOutline}`;
    textCol = BRAND.btnLabel;
  }

  return (
    <span
      style={{
        display: "inline-block",
        padding: pad,
        borderRadius: radius,
        fontSize: "10px",
        fontWeight: 600,
        letterSpacing: "0.08em",
        color: textCol,
        backgroundColor: bg,
        border: border,
        textDecoration: textDeco,
        whiteSpace: "nowrap",
        maxWidth: "220px",
        overflow: "hidden",
        textOverflow: "ellipsis",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      {label}
    </span>
  );
}

// ─── Stat Card ───
function StatCard({ value, label, sublabel, accent }) {
  return (
    <div
      style={{
        flex: 1,
        minWidth: "140px",
        padding: "20px 24px",
        backgroundColor: BRAND.white,
        borderRadius: "12px",
        border: `1px solid ${accent ? BRAND.dark : "#e8e7e4"}`,
      }}
    >
      <div style={{ fontSize: "32px", fontWeight: 700, color: BRAND.dark, fontFamily: "'DM Sans', sans-serif", lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontSize: "13px", fontWeight: 600, color: BRAND.text, marginTop: "6px" }}>{label}</div>
      {sublabel && <div style={{ fontSize: "11px", color: BRAND.textMuted, marginTop: "2px" }}>{sublabel}</div>}
    </div>
  );
}

// ─── Row Detail Drawer ───
function RowDetail({ item, onClose, setZoomImage }) {
  const hConfig = HIERARCHY_CONFIG[item.hierarchy] || HIERARCHY_CONFIG["PRIMARY"];
  const sConfig = STATUS_CONFIG[item.status] || STATUS_CONFIG["LIVE"];

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        right: 0,
        bottom: 0,
        width: "480px",
        maxWidth: "90vw",
        backgroundColor: BRAND.white,
        boxShadow: "-8px 0 40px rgba(0,0,0,0.12)",
        zIndex: 1000,
        overflowY: "auto",
        padding: "32px 28px",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" }}>
        <span style={{ fontSize: "11px", color: BRAND.textMuted, letterSpacing: "0.08em", fontWeight: 600 }}>
          CTA DETAIL - {item.id.toUpperCase()}
        </span>
        <button
          onClick={onClose}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: "20px",
            color: BRAND.textMuted,
            padding: "4px 8px",
          }}
        >
          ✕
        </button>
      </div>

      <div style={{ marginBottom: "24px" }}>
        {item.variants && item.variants.length > 0 ? (
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
            {item.variants.map((v, i) => (
              <CTAPreview key={i} label={item.label} hierarchy={v.hierarchy} />
            ))}
          </div>
        ) : (
          <CTAPreview label={item.label} hierarchy={item.hierarchy} />
        )}
      </div>

      <div style={{ display: "flex", gap: "8px", marginBottom: "28px", flexWrap: "wrap" }}>
        <Pill label={hConfig.label} color={hConfig.bg === "transparent" ? hConfig.color : hConfig.textColor} bg={hConfig.bg === "transparent" ? BRAND.surfaceAlt : hConfig.bg} />
        <Pill label={hConfig.style} color={BRAND.textMuted} bg={BRAND.surfaceAlt} />
        <Pill label={sConfig.label} color={sConfig.color} bg={sConfig.bg} />
        {item.hasFree && <Pill label='Contains "FREE"' color={BRAND.red} bg="#fdeaea" />}
      </div>

      {/* Button Variants */}
      {item.variants && item.variants.length > 0 ? (
        <div style={{ marginBottom: "18px" }}>
          <div style={{ fontSize: "10px", fontWeight: 700, color: BRAND.textMuted, letterSpacing: "0.08em", marginBottom: "6px", textTransform: "uppercase" }}>
            Button Variant{item.variants.length > 1 ? "s" : ""}
          </div>
          {item.variants.map((v, i) => {
            const vConfig = HIERARCHY_CONFIG[v.hierarchy] || HIERARCHY_CONFIG["PRIMARY"];
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                <Pill label={vConfig.variant} color={vConfig.bg === "transparent" ? vConfig.color : vConfig.textColor} bg={vConfig.bg === "transparent" ? BRAND.surfaceAlt : vConfig.bg} />
                <span style={{ fontSize: "12px", color: BRAND.textMuted }}>{v.desc}</span>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ marginBottom: "18px" }}>
          <div style={{ fontSize: "10px", fontWeight: 700, color: BRAND.textMuted, letterSpacing: "0.08em", marginBottom: "4px", textTransform: "uppercase" }}>
            Button Variant
          </div>
          <div style={{ fontSize: "14px", color: BRAND.text, lineHeight: 1.5 }}>{hConfig.variant}</div>
        </div>
      )}

      {[
        { label: "Page", value: item.page },
        { label: "Section", value: item.section },
        { label: "Destination", value: item.destination },
        { label: "Dev Reference / CSS Class", value: item.devRef || "TBD - pending dev team convention" },
        { label: "PostHog Event", value: item.postHogEvent || "-" },
        { label: "Rationale", value: item.rationale },
        { label: "Notes", value: item.notes || "-" },
      ].map((field, i) => (
        <div key={i} style={{ marginBottom: "18px" }}>
          <div style={{ fontSize: "10px", fontWeight: 700, color: BRAND.textMuted, letterSpacing: "0.08em", marginBottom: "4px", textTransform: "uppercase" }}>
            {field.label}
          </div>
          <div style={{ fontSize: "14px", color: BRAND.text, lineHeight: 1.5 }}>{field.value}</div>
        </div>
      ))}

      {/* Screenshot Reference */}
      {(() => {
        const screenshotData = SCREENSHOT_MAP[item.id];
        const validImgs = screenshotData ? screenshotData.imgs.filter(key => SCREENSHOTS[key]) : [];
        if (validImgs.length > 0) {
          return (
            <div style={{ marginTop: "20px", marginBottom: "20px" }}>
              <div style={{ fontSize: "10px", fontWeight: 700, color: BRAND.textMuted, letterSpacing: "0.08em", marginBottom: "8px", textTransform: "uppercase" }}>
                Visual Reference{validImgs.length > 1 ? `s (${validImgs.length})` : ""} - click to expand
              </div>
              <div style={{ display: "grid", gridTemplateColumns: validImgs.length > 1 ? "1fr 1fr" : "1fr", gap: "8px" }}>
                {validImgs.map((key, i) => (
                  <div
                    key={key}
                    onClick={() => setZoomImage({ src: SCREENSHOTS[key], alt: `Reference: ${item.label}`, note: screenshotData.note })}
                    style={{
                      borderRadius: "8px",
                      overflow: "hidden",
                      border: "1px solid #e8e7e4",
                      cursor: "zoom-in",
                    }}
                  >
                    <img
                      src={SCREENSHOTS[key]}
                      alt={`Reference ${i + 1} for ${item.label}`}
                      style={{
                        width: "100%",
                        display: "block",
                      }}
                    />
                  </div>
                ))}
              </div>
              <div style={{ fontSize: "11px", color: BRAND.textMuted, marginTop: "6px", lineHeight: 1.4 }}>
                {screenshotData.note}
              </div>
            </div>
          );
        }
        return (
          <div style={{ marginTop: "20px", marginBottom: "20px" }}>
            <div style={{ fontSize: "10px", fontWeight: 700, color: BRAND.textMuted, letterSpacing: "0.08em", marginBottom: "8px", textTransform: "uppercase" }}>
              Visual Reference
            </div>
            <div
              style={{
                padding: "16px",
                borderRadius: "8px",
                backgroundColor: BRAND.inProgress,
                border: "1px dashed #d0cfcc",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: "12px", color: BRAND.inProgressText, fontWeight: 500 }}>
                Screenshot pending
              </div>
              <div style={{ fontSize: "11px", color: BRAND.inProgressText, marginTop: "4px" }}>
                Visual reference not yet available for this CTA
              </div>
            </div>
          </div>
        );
      })()}

      {item.flagNote && (
        <div
          style={{
            marginTop: "20px",
            padding: "14px 16px",
            backgroundColor: BRAND.yellowLight,
            borderRadius: "8px",
            borderLeft: `3px solid ${BRAND.yellow}`,
          }}
        >
          <div style={{ fontSize: "10px", fontWeight: 700, color: BRAND.orange, letterSpacing: "0.06em", marginBottom: "4px" }}>
            ⚑ FLAG FOR REVIEW
          </div>
          <div style={{ fontSize: "13px", color: BRAND.text, lineHeight: 1.5 }}>{item.flagNote}</div>
        </div>
      )}
    </div>
  );
}

// ─── Main App ───
export default function ButtonSystemMatrix() {
  const [filterPage, setFilterPage] = useState("All Pages");
  const [filterHierarchy, setFilterHierarchy] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [activeTab, setActiveTab] = useState("matrix");
  const [zoomImage, setZoomImage] = useState(null);
  const [showOtherCTAs, setShowOtherCTAs] = useState(false);

  // Separate primary CTAs from secondary/utility CTAs
  const primaryCTAIds = ["cta-01", "cta-02", "cta-03", "cta-04", "cta-05", "cta-06", "cta-07", "cta-10", "cta-09"];
  const otherCTAIds = ["cta-15", "cta-16", "cta-11", "cta-08", "cta-12", "cta-13", "cta-17", "cta-14"];

  const filtered = useMemo(() => {
    return ctaData.filter((item) => {
      if (filterPage !== "All Pages" && item.page !== filterPage) return false;
      if (filterHierarchy !== "ALL" && item.hierarchy !== filterHierarchy) return false;
      if (filterStatus !== "ALL" && item.status !== filterStatus) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          item.label.toLowerCase().includes(q) ||
          item.page.toLowerCase().includes(q) ||
          item.section.toLowerCase().includes(q) ||
          item.destination.toLowerCase().includes(q) ||
          (item.rationale && item.rationale.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [filterPage, filterHierarchy, filterStatus, searchQuery]);

  const stats = useMemo(() => {
    const total = ctaData.length;
    const byHierarchy = {};
    const byPage = {};
    const byStatus = {};
    const destinations = new Set();
    const uniqueLabels = new Set();
    ctaData.forEach((item) => {
      byHierarchy[item.hierarchy] = (byHierarchy[item.hierarchy] || 0) + 1;
      byPage[item.page] = (byPage[item.page] || 0) + 1;
      byStatus[item.status] = (byStatus[item.status] || 0) + 1;
      destinations.add(item.destination);
      uniqueLabels.add(item.label);
    });
    return { total, byHierarchy, byPage, byStatus, destinations: destinations.size, uniqueLabels: uniqueLabels.size };
  }, []);

  const flaggedItems = ctaData.filter((i) => i.flagNote);

  return (
    <div style={{ minHeight: "100vh", backgroundColor: BRAND.surface, fontFamily: "'DM Sans', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700&display=swap" rel="stylesheet" />

      {/* ── HEADER ── */}
      <div style={{ backgroundColor: BRAND.dark, padding: "40px 40px 32px", color: BRAND.white }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px" }}>
            <div>
              <div style={{ fontSize: "11px", letterSpacing: "0.12em", fontWeight: 600, color: "rgba(255,255,255,0.5)", marginBottom: "8px", textTransform: "uppercase" }}>
                Gameday Men's Health - CRO
              </div>
              <h1 style={{ fontSize: "28px", fontWeight: 700, margin: 0, lineHeight: 1.2 }}>
                CTA Button System
              </h1>
              <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.6)", margin: "8px 0 0", maxWidth: "600px", lineHeight: 1.5 }}>
                Reference matrix for CTA labels, hierarchy, and placement across the Corporate site ecosystem. V1 - Pre-launch baseline.
              </p>
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
              <Pill label="CORPORATE" color="rgba(255,255,255,0.8)" bg="rgba(255,255,255,0.12)" />
              <Pill label="V1 - MARCH 2026" color="rgba(255,255,255,0.7)" bg="rgba(255,255,255,0.1)" />
              <Pill label="WIP" color={BRAND.orange} bg="rgba(212,138,41,0.15)" />
            </div>
          </div>

          {/* ── Tabs ── */}
          <div style={{ display: "flex", gap: "0", marginTop: "28px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
            {[
              { key: "matrix", label: "Reference Matrix" },
              { key: "overview", label: "System Overview" },
              { key: "flags", label: `Flags & A/B Queue (${flaggedItems.length})` },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  background: "none",
                  border: "none",
                  padding: "10px 20px",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                  color: activeTab === tab.key ? BRAND.white : "rgba(255,255,255,0.4)",
                  borderBottom: activeTab === tab.key ? `2px solid rgba(255,255,255,0.8)` : "2px solid transparent",
                  marginBottom: "-1px",
                  fontFamily: "'DM Sans', sans-serif",
                  transition: "all 0.2s",
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "28px 40px 60px" }}>
        {/* ═══ OVERVIEW TAB ═══ */}
        {activeTab === "overview" && (
          <div>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "32px" }}>
              <StatCard value={stats.total} label="Total CTAs Mapped" sublabel="Across all Corporate pages" accent />
              <StatCard value={stats.uniqueLabels} label="Unique Labels" sublabel="Distinct button text strings" />
              <StatCard value={stats.destinations} label="Destinations" sublabel="Unique target pages/actions" />
              <StatCard value={stats.byStatus.PENDING || 0} label="Pending Dev" sublabel="Not yet implemented" />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              {/* By Hierarchy */}
              <div style={{ backgroundColor: BRAND.white, borderRadius: "12px", padding: "24px", border: "1px solid #e8e7e4" }}>
                <h3 style={{ fontSize: "13px", fontWeight: 700, color: BRAND.textMuted, letterSpacing: "0.06em", margin: "0 0 16px", textTransform: "uppercase" }}>
                  By Hierarchy Level
                </h3>
                {Object.entries(stats.byHierarchy).map(([key, count]) => {
                  const config = HIERARCHY_CONFIG[key];
                  return (
                    <div key={key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #f0efed" }}>
                      <Pill label={config.label} color={config.bg === "transparent" ? config.color : config.textColor} bg={config.bg === "transparent" ? BRAND.surfaceAlt : config.bg} />
                      <span style={{ fontSize: "18px", fontWeight: 700, color: BRAND.dark }}>{count}</span>
                    </div>
                  );
                })}
              </div>

              {/* By Page */}
              <div style={{ backgroundColor: BRAND.white, borderRadius: "12px", padding: "24px", border: "1px solid #e8e7e4" }}>
                <h3 style={{ fontSize: "13px", fontWeight: 700, color: BRAND.textMuted, letterSpacing: "0.06em", margin: "0 0 16px", textTransform: "uppercase" }}>
                  By Page
                </h3>
                {Object.entries(stats.byPage)
                  .sort((a, b) => b[1] - a[1])
                  .map(([page, count]) => (
                    <div key={page} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #f0efed" }}>
                      <span style={{ fontSize: "13px", color: BRAND.text }}>{page}</span>
                      <span style={{ fontSize: "18px", fontWeight: 700, color: BRAND.dark }}>{count}</span>
                    </div>
                  ))}
              </div>
            </div>

            {/* Hierarchy Rules */}
            <div style={{ backgroundColor: BRAND.white, borderRadius: "12px", padding: "28px", border: "1px solid #e8e7e4", marginTop: "20px" }}>
              <h3 style={{ fontSize: "13px", fontWeight: 700, color: BRAND.textMuted, letterSpacing: "0.06em", margin: "0 0 20px", textTransform: "uppercase" }}>
                Hierarchy Rules
              </h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
                {[
                  { level: "PRIMARY", desc: "Conversion-driving CTAs. Lead to Location Finder, booking, or direct conversion actions. Maximum visual weight." },
                  { level: "PRIMARY_LIGHT", desc: "Primary conversion CTAs on dark-background sections. Same priority as Primary but inverted colors for contrast and accessibility." },
                  { level: "SECONDARY", desc: "Informational navigation. Lead to content pages (treatments, about, medical board). Supports conversion indirectly through education and trust." },
                  { level: "TERTIARY", desc: "Content-level actions. Article links, professional profiles, informational links. Minimal visual weight to keep conversion CTAs dominant." },
                  { level: "TERTIARY_SOFT", desc: "Low-priority engagement actions. Soft fill background (#DDDAD8) with subtle outline (#A3A19F). Used for footer links, social engagement." },
                  { level: "NAV", desc: "Persistent conversion CTA in the global navigation bar. Always visible, always accessible. Consistent label across all pages." },
                ].map((rule) => {
                  const config = HIERARCHY_CONFIG[rule.level];
                  return (
                    <div key={rule.level} style={{ padding: "16px", borderRadius: "8px", backgroundColor: BRAND.surface }}>
                      <div style={{ marginBottom: "8px" }}>
                        <Pill label={config.label} color={config.bg === "transparent" ? config.color : config.textColor} bg={config.bg === "transparent" ? BRAND.surfaceAlt : config.bg} />
                      </div>
                      <div style={{ marginBottom: "10px" }}>
                        <CTAPreview label="EXAMPLE LABEL" hierarchy={rule.level} />
                      </div>
                      <div style={{ fontSize: "11px", color: BRAND.dark, fontWeight: 600, marginBottom: "4px" }}>{config.variant}</div>
                      <div style={{ fontSize: "12px", color: BRAND.text, marginTop: "6px", lineHeight: 1.5 }}>{rule.desc}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ═══ FLAGS TAB ═══ */}
        {activeTab === "flags" && (
          <div>
            <p style={{ fontSize: "14px", color: BRAND.textMuted, marginBottom: "24px", lineHeight: 1.5 }}>
              Items flagged for post-launch review, A/B testing candidates, and pending dev implementations.
            </p>
            {flaggedItems.map((item) => {
              const hConfig = HIERARCHY_CONFIG[item.hierarchy] || HIERARCHY_CONFIG["PRIMARY"];
              const sConfig = STATUS_CONFIG[item.status] || STATUS_CONFIG["LIVE"];
              return (
                <div
                  key={item.id}
                  style={{
                    backgroundColor: BRAND.white,
                    borderRadius: "12px",
                    padding: "24px",
                    border: "1px solid #e8e7e4",
                    marginBottom: "12px",
                    borderLeft: `3px solid ${BRAND.yellow}`,
                    cursor: "pointer",
                  }}
                  onClick={() => setSelectedItem(item)}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
                    <div>
                      <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "8px" }}>
                        <CTAPreview label={item.label} hierarchy={item.hierarchy} />
                        <Pill label={hConfig.label} color={hConfig.bg === "transparent" ? hConfig.color : hConfig.textColor} bg={hConfig.bg === "transparent" ? BRAND.surfaceAlt : hConfig.bg} />
                        <Pill label={sConfig.label} color={sConfig.color} bg={sConfig.bg} />
                      </div>
                      <div style={{ fontSize: "12px", color: BRAND.textMuted }}>{item.page} - {item.section}</div>
                    </div>
                  </div>
                  <div
                    style={{
                      marginTop: "12px",
                      padding: "10px 14px",
                      backgroundColor: BRAND.yellowLight,
                      borderRadius: "6px",
                      fontSize: "13px",
                      color: BRAND.text,
                      lineHeight: 1.5,
                    }}
                  >
                    ⚑ {item.flagNote}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ═══ MATRIX TAB ═══ */}
        {activeTab === "matrix" && (
          <div>
            {/* Filters */}
            <div
              style={{
                display: "flex",
                gap: "12px",
                flexWrap: "wrap",
                marginBottom: "20px",
                alignItems: "center",
              }}
            >
              <input
                type="text"
                placeholder="Search labels, pages, destinations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  flex: "1 1 240px",
                  padding: "10px 16px",
                  borderRadius: "8px",
                  border: "1px solid #e0dfdc",
                  fontSize: "13px",
                  fontFamily: "'DM Sans', sans-serif",
                  backgroundColor: BRAND.white,
                  outline: "none",
                }}
              />

              <select
                value={filterPage}
                onChange={(e) => setFilterPage(e.target.value)}
                style={{
                  padding: "10px 14px",
                  borderRadius: "8px",
                  border: "1px solid #e0dfdc",
                  fontSize: "13px",
                  fontFamily: "'DM Sans', sans-serif",
                  backgroundColor: BRAND.white,
                  cursor: "pointer",
                }}
              >
                <option value="All Pages">All Pages</option>
                <option disabled>-- Confirmed --</option>
                {PAGES_CONFIRMED.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
                <option disabled>-- In Progress --</option>
                {PAGES_INFERRED.map((p) => (
                  <option key={p} value={p}>- {p}</option>
                ))}
              </select>

              <select
                value={filterHierarchy}
                onChange={(e) => setFilterHierarchy(e.target.value)}
                style={{
                  padding: "10px 14px",
                  borderRadius: "8px",
                  border: "1px solid #e0dfdc",
                  fontSize: "13px",
                  fontFamily: "'DM Sans', sans-serif",
                  backgroundColor: BRAND.white,
                  cursor: "pointer",
                }}
              >
                <option value="ALL">All Levels</option>
                {Object.entries(HIERARCHY_CONFIG).map(([key, config]) => (
                  <option key={key} value={key}>{config.label}</option>
                ))}
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={{
                  padding: "10px 14px",
                  borderRadius: "8px",
                  border: "1px solid #e0dfdc",
                  fontSize: "13px",
                  fontFamily: "'DM Sans', sans-serif",
                  backgroundColor: BRAND.white,
                  cursor: "pointer",
                }}
              >
                <option value="ALL">All Statuses</option>
                {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                  <option key={key} value={key}>{config.label}</option>
                ))}
              </select>

              <span style={{ fontSize: "12px", color: BRAND.textMuted, fontWeight: 600 }}>
                {filtered.length} of {ctaData.length} CTAs
              </span>
            </div>

            {/* Table */}
            <div
              style={{
                backgroundColor: BRAND.white,
                borderRadius: "12px",
                border: "1px solid #e8e7e4",
                overflow: "hidden",
              }}
            >
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                  <thead>
                    <tr style={{ backgroundColor: BRAND.dark, color: BRAND.white }}>
                      {["CTA Label", "Level", "Variant", "Page", "Section", "Destination", "Status", ""].map(
                        (col, i) => (
                          <th
                            key={i}
                            style={{
                              padding: "12px 16px",
                              textAlign: "left",
                              fontSize: "10px",
                              fontWeight: 700,
                              letterSpacing: "0.08em",
                              textTransform: "uppercase",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {col}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {/* Primary/Core CTAs */}
                    {primaryCTAIds.map(id => filtered.find(item => item.id === id)).filter(Boolean).map((item, idx) => {
                      const hConfig = HIERARCHY_CONFIG[item.hierarchy] || HIERARCHY_CONFIG["PRIMARY"];
                      const sConfig = STATUS_CONFIG[item.status] || STATUS_CONFIG["LIVE"];
                      return (
                        <tr
                          key={item.id}
                          onClick={() => setSelectedItem(item)}
                          style={{
                            borderBottom: "1px solid #f0efed",
                            cursor: "pointer",
                            backgroundColor: idx % 2 === 0 ? BRAND.white : "#F7F6F4",
                            transition: "background-color 0.15s",
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = BRAND.surfaceLight)}
                          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = idx % 2 === 0 ? BRAND.white : "#F7F6F4")}
                        >
                          <td style={{ padding: "12px 16px" }}>
                            <CTAPreview label={item.label} hierarchy={item.hierarchy} />
                          </td>
                          <td style={{ padding: "12px 16px" }}>
                            <Pill
                              label={hConfig.label}
                              color={hConfig.bg === "transparent" ? hConfig.color : hConfig.textColor}
                              bg={hConfig.bg === "transparent" ? BRAND.surfaceAlt : hConfig.bg}
                            />
                          </td>
                          <td style={{ padding: "12px 16px", color: BRAND.textMuted, fontSize: "12px", whiteSpace: "nowrap" }}>{hConfig.variant}</td>
                          <td style={{ padding: "12px 16px", color: BRAND.text, whiteSpace: "nowrap" }}>{item.page}</td>
                          <td style={{ padding: "12px 16px", color: BRAND.textMuted, maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.section}</td>
                          <td style={{ padding: "12px 16px", color: BRAND.text, whiteSpace: "nowrap" }}>{item.destination}</td>
                          <td style={{ padding: "12px 16px" }}>
                            <Pill label={sConfig.label} color={sConfig.color} bg={sConfig.bg} />
                          </td>
                          <td style={{ padding: "12px 16px", whiteSpace: "nowrap" }}>
                            {SCREENSHOT_MAP[item.id] && SCREENSHOT_MAP[item.id].imgs.length > 0 && <span style={{ color: BRAND.green, fontSize: "13px", marginRight: "4px" }} title="Has visual reference">📷</span>}
                            {item.flagNote && <span style={{ color: BRAND.yellow, fontSize: "14px" }}>⚑</span>}
                          </td>
                        </tr>
                      );
                    })}

                    {/* Separator + Toggle for Secondary/Utility CTAs */}
                    {filtered.some(item => otherCTAIds.includes(item.id)) && (
                      <tr>
                        <td colSpan={8} style={{ padding: "0" }}>
                          <div
                            onClick={() => setShowOtherCTAs(!showOtherCTAs)}
                            style={{
                              padding: "12px 16px",
                              backgroundColor: BRAND.surface,
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                              borderTop: "2px solid " + BRAND.surfaceAlt,
                              borderBottom: "2px solid " + BRAND.surfaceAlt,
                            }}
                          >
                            <span style={{ fontSize: "12px", fontWeight: 700, color: BRAND.text, letterSpacing: "0.06em", textTransform: "uppercase" }}>
                              Utility CTAs ({otherCTAIds.filter(id => filtered.some(item => item.id === id)).length})
                            </span>
                            <span style={{ fontSize: "11px", color: BRAND.textMuted }}>
                              {showOtherCTAs ? "Click to collapse ▲" : "Click to expand ▼"}
                            </span>
                          </div>
                        </td>
                      </tr>
                    )}

                    {/* Secondary/Utility CTAs (collapsible) */}
                    {showOtherCTAs && otherCTAIds.map(id => filtered.find(item => item.id === id)).filter(Boolean).map((item, idx) => {
                      const hConfig = HIERARCHY_CONFIG[item.hierarchy] || HIERARCHY_CONFIG["PRIMARY"];
                      const sConfig = STATUS_CONFIG[item.status] || STATUS_CONFIG["LIVE"];
                      return (
                        <tr
                          key={item.id}
                          onClick={() => setSelectedItem(item)}
                          style={{
                            borderBottom: "1px solid #f0efed",
                            cursor: "pointer",
                            backgroundColor: idx % 2 === 0 ? BRAND.white : "#F7F6F4",
                            transition: "background-color 0.15s",
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = BRAND.surfaceLight)}
                          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = idx % 2 === 0 ? BRAND.white : "#F7F6F4")}
                        >
                          <td style={{ padding: "12px 16px" }}>
                            <CTAPreview label={item.label} hierarchy={item.hierarchy} />
                          </td>
                          <td style={{ padding: "12px 16px" }}>
                            <Pill
                              label={hConfig.label}
                              color={hConfig.bg === "transparent" ? hConfig.color : hConfig.textColor}
                              bg={hConfig.bg === "transparent" ? BRAND.surfaceAlt : hConfig.bg}
                            />
                          </td>
                          <td style={{ padding: "12px 16px", color: BRAND.textMuted, fontSize: "12px", whiteSpace: "nowrap" }}>{hConfig.variant}</td>
                          <td style={{ padding: "12px 16px", color: BRAND.text, whiteSpace: "nowrap" }}>{item.page}</td>
                          <td style={{ padding: "12px 16px", color: BRAND.textMuted, maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.section}</td>
                          <td style={{ padding: "12px 16px", color: BRAND.text, whiteSpace: "nowrap" }}>{item.destination}</td>
                          <td style={{ padding: "12px 16px" }}>
                            <Pill label={sConfig.label} color={sConfig.color} bg={sConfig.bg} />
                          </td>
                          <td style={{ padding: "12px 16px", whiteSpace: "nowrap" }}>
                            {SCREENSHOT_MAP[item.id] && SCREENSHOT_MAP[item.id].imgs.length > 0 && <span style={{ color: BRAND.green, fontSize: "13px", marginRight: "4px" }} title="Has visual reference">📷</span>}
                            {item.flagNote && <span style={{ color: BRAND.yellow, fontSize: "14px" }}>⚑</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Detail Drawer ── */}
      {selectedItem && (
        <>
          <div
            onClick={() => setSelectedItem(null)}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0,0,0,0.3)",
              zIndex: 999,
            }}
          />
          <RowDetail item={selectedItem} onClose={() => setSelectedItem(null)} setZoomImage={setZoomImage} />
        </>
      )}

      {/* Zoom Modal */}
      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.85)",
            zIndex: 2000,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            cursor: "zoom-out",
            padding: "20px",
          }}
        >
          <img
            src={zoomImage.src}
            alt={zoomImage.alt}
            style={{
              width: "85vw",
              maxHeight: "85vh",
              objectFit: "contain",
              borderRadius: "8px",
              boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
            }}
          />
          <div style={{ color: "rgba(255,255,255,0.7)", fontSize: "13px", marginTop: "16px", textAlign: "center", maxWidth: "600px", lineHeight: 1.5 }}>
            {zoomImage.note}
          </div>
          <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "11px", marginTop: "8px" }}>
            Click anywhere to close
          </div>
        </div>
      )}
    </div>
  );
}
