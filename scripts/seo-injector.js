import fs from 'fs';
import path from 'path';
import { generateDynamicCopy, generateDynamicMeta, generateProjectCopy } from '../src/utils/copyEngine.ts';
import { GEO_COORDINATES, ALL_MUMBAI_LOCATIONS, PUNE_NEIGHBORHOOD_USPS, getNearbyMicroLocations } from '../src/registry/seo_registry.ts';

const publicDir = path.join(process.cwd(), 'dist');
const routesPath = path.join(publicDir, 'routes.json');
const indexPath = path.join(publicDir, 'index.html');

if (!fs.existsSync(routesPath) || !fs.existsSync(indexPath)) {
  console.log('Missing routes.json or index.html. Run build first.');
  process.exit(1);
}

const routes = JSON.parse(fs.readFileSync(routesPath, 'utf8'));
const baseHtml = fs.readFileSync(indexPath, 'utf8');

// Helper to normalize strings for display
function capitalize(str) {
  if (!str) return '';
  return str.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}

// Single-source-of-truth Mumbai micro-market lookup
const MUMBAI_LOCATIONS = new Set(ALL_MUMBAI_LOCATIONS.map(m => m.toLowerCase()));

function getCityForLocation(loc) {
  if (!loc) return 'Pune & Mumbai';
  return MUMBAI_LOCATIONS.has(loc.toLowerCase()) ? 'Mumbai' : 'Pune';
}

function formatLocationLabel(loc, city) {
  if (!loc || loc.toLowerCase() === city.toLowerCase()) {
    return `${city}, Maharashtra`;
  }
  return `${loc}, ${city}`;
}

// Popular locations for cross-linking
const POPULAR_LOCATIONS = [
  'Baner', 'Wakad', 'Hinjewadi', 'Kharadi', 'Koregaon Park',
  'Aundh', 'Balewadi', 'Kothrud', 'Viman Nagar', 'Magarpatta',
  'Bavdhan', 'Ravet', 'Pimple Saudagar', 'Tathawade',
  'Bandra', 'Worli', 'Juhu', 'Powai', 'Lower Parel', 'Thane', 'Navi Mumbai'
];

// Core all-intent services for hyper-local micro-location cross-linking
const POPULAR_SERVICES = [
  { name: 'Modular Kitchen Designers', slug: 'modular-kitchen-designers' },
  { name: 'Turnkey Interiors', slug: 'turnkey-interiors' },
  { name: '2 BHK Interior Designers', slug: '2-bhk-interior-designers' },
  { name: '3 BHK Interior Designers', slug: '3-bhk-interior-designers' },
  { name: '4 BHK Interior Designers', slug: '4-bhk-interior-designers' },
  { name: 'Luxury Interior Designers', slug: 'luxury-interior-designers' },
  { name: 'Villa Interior Designers', slug: 'villa-interior-designers' },
  { name: 'Office Interior Designers', slug: 'office-interior-designers' },
  { name: 'Home Renovation', slug: 'home-renovation' },
  { name: 'Custom Wardrobe Design', slug: 'custom-wardrobe-design' },
  { name: 'Vastu Compliant Interior Design', slug: 'vastu-compliant-interior-design' },
  { name: 'Interior Design Cost Calculator', slug: 'interior-design-cost-calculator' }
];

// Helper to calibrate titles strictly under 60 characters for pristine SERP display
function buildSerpTitle(text, brand = 'KS Design Studio') {
  const candidate = `${text} | ${brand}`;
  if (candidate.length <= 60) return candidate;
  const maxLen = 60 - 3 - brand.length;
  let trimmed = text.slice(0, maxLen).replace(/\s+\S*$/, '');
  trimmed = trimmed.replace(/\s*(&|,|-|and|in)\s*$/i, '').trim();
  return `${trimmed} | ${brand}`;
}

function formatRouteDetails(route) {
  const parts = route.split('/').filter(Boolean);
  if (parts.length === 0) {
    return {
      title: 'KS Design Studio | Luxury Interior Designers Pune & Mumbai',
      h1: 'KS Design Studio — Luxury Interior Designers in Pune & Mumbai',
      subject: 'Interior Design',
      loc: 'Pune',
      city: 'Pune',
      type: 'home'
    };
  }

  // 1. Location landing (/interiors-in/:location)
  if (parts[0] === 'interiors-in' && parts[1]) {
    const loc = capitalize(parts[1]);
    const city = getCityForLocation(loc);
    const candidate = `Luxury Interior Designers in ${loc}, ${city} | KS Design Studio`;
    const title = candidate.length <= 60 ? candidate : buildSerpTitle(`Luxury Interior Designers in ${loc}`);
    return {
      title,
      h1: `Luxury Interior Designers in ${loc}, ${city}`,
      subject: 'Interior Design',
      loc,
      city,
      type: 'location'
    };
  }

  // 2. Cost Guide (/cost-guide/:location)
  if (parts[0] === 'cost-guide' && parts[1]) {
    const loc = capitalize(parts[1]);
    const city = getCityForLocation(loc);
    const candidate = `Interior Design Cost in ${loc}, ${city} | KS Design Studio`;
    const title = candidate.length <= 60 ? candidate : buildSerpTitle(`Interior Design Cost in ${loc}`);
    return {
      title,
      h1: `2026 Interior Design Cost Guide in ${loc}, ${city}`,
      subject: 'Interior Design Cost',
      loc,
      city,
      type: 'cost'
    };
  }

  // 3. Service (/services/:serviceName)
  if (parts[0] === 'services' && parts[1]) {
    const srv = capitalize(parts[1]);
    const candidate1 = `${srv} in Pune & Mumbai | KS Design Studio`;
    const candidate2 = `${srv}, Pune & Mumbai | KS Design Studio`;
    const title = candidate1.length <= 60 ? candidate1 : (candidate2.length <= 60 ? candidate2 : buildSerpTitle(`${srv} in Pune`));
    return {
      title,
      h1: `Best ${srv} in Pune & Mumbai`,
      subject: srv,
      loc: 'Pune',
      city: 'Pune',
      type: 'service'
    };
  }

  // 4. Location + Service (/service/:locationSlug/:serviceSlug)
  if (parts[0] === 'service' && parts[1] && parts[2]) {
    const loc = capitalize(parts[1]);
    const city = getCityForLocation(loc);
    const srv = capitalize(parts[2]);
    const candidate = `${srv} in ${loc}, ${city} | KS Design Studio`;
    const title = candidate.length <= 60 ? candidate : buildSerpTitle(`${srv} in ${loc}`);
    return {
      title,
      h1: `${srv} in ${loc}, ${city}`,
      subject: srv,
      loc,
      city,
      type: 'service-location'
    };
  }

  // 5. Builder (/builder/:builderName)
  if (parts[0] === 'builder' && parts[1] && !parts[2]) {
    const builder = capitalize(parts[1]);
    const candidate = `Interior Design for ${builder} | KS Design Studio`;
    const title = candidate.length <= 60 ? candidate : buildSerpTitle(`Interiors for ${builder}`);
    return {
      title,
      h1: `Interior Designers for ${builder} Projects`,
      subject: `${builder} Interiors`,
      loc: 'Pune',
      city: 'Pune',
      type: 'builder'
    };
  }

  // 6. Builder + Project (/builder/:builderName/:projectName) or (/interiors-at/:projectName)
  if ((parts[0] === 'builder' && parts[1] && parts[2]) || (parts[0] === 'interiors-at' && parts[1])) {
    const proj = capitalize(parts[2] || parts[1]);
    const candidate = `Interior Design for ${proj} | KS Design Studio`;
    const title = candidate.length <= 60 ? candidate : buildSerpTitle(`Interiors for ${proj}`);
    return {
      title,
      h1: `Bespoke Interior Design for ${proj}`,
      subject: `${proj} Interiors`,
      loc: 'Pune',
      city: 'Pune',
      type: 'project'
    };
  }

  // 7. Magazine (/magazine/:slug)
  if (parts[0] === 'magazine' && parts[1]) {
    const article = capitalize(parts[1]);
    const candidate = `${article} | KS Design Studio`;
    const title = candidate.length <= 60 ? candidate : buildSerpTitle(article);
    return {
      title,
      h1: article,
      subject: 'Architectural Journal',
      loc: 'Pune',
      city: 'Pune',
      type: 'magazine'
    };
  }

  const generic = capitalize(parts.join(' '));
  return {
    title: buildSerpTitle(generic),
    h1: generic,
    subject: 'Interior Design',
    loc: 'Pune',
    city: 'Pune',
    type: 'generic'
  };
}

function buildPreRenderedHTML(details, fullUrl, dynamicCopy) {
  const { h1, subject, loc, type } = details;
  const city = details.city || getCityForLocation(loc);
  const locDisplay = formatLocationLabel(loc, city);
  const locSlug = loc.toLowerCase().replace(/\s+/g, '-');
  const isMumbai = city === 'Mumbai';
  const neighborhoodUsp = PUNE_NEIGHBORHOOD_USPS[loc] || (
    isMumbai
      ? `Coastal high-rise engineering, space-saving luxury modulars, and moisture-resistant turnkey interiors tailored for ${loc}, Mumbai.`
      : `Vastu-compliant architectural layouts, German CNC factory joinery, and 45-day turnkey execution tailored for ${loc}, Pune.`
  );
  const climateSpec = isMumbai
    ? `Engineered specifically for Mumbai's coastal humidity and monsoon micro-climate: IS 710 BWP boiling-water-proof marine plywood, SS304 anti-corrosion Blum/Hettich hardware, anti-fungal PU finishes, and acoustic double-glazed balcony transitions.`
    : `Engineered for Pune's Deccan climate and modern high-rise developments: zero-warping calibrated HDHMR & BWP marine ply, thermal-resistant quartz countertops, smart home lighting automation, and dust-sealed German edge-banding.`;

  // Dynamic image selection and alt tag hardening based on typology/subject
  let heroImg = 'https://ksdesignstudio.in/assets/images/hero_foyer.webp';
  let imgType = 'Luxury Interior Design & Turnkey Architecture';
  const subLower = (subject || '').toLowerCase();
  if (subLower.includes('kitchen')) {
    heroImg = 'https://ksdesignstudio.in/assets/images/ks_tectonic_kitchen.webp';
    imgType = 'Modular Kitchen Architecture & Precision Joinery';
  } else if (subLower.includes('bedroom') || subLower.includes('bungalow') || subLower.includes('villa')) {
    heroImg = 'https://ksdesignstudio.in/assets/images/ks_monograph_bedroom.webp';
    imgType = 'Bespoke Master Suite & Luxury Living Architecture';
  } else if (subLower.includes('commercial') || subLower.includes('office')) {
    heroImg = 'https://ksdesignstudio.in/assets/images/ks_corporate_office.webp';
    imgType = 'Modern Corporate & Commercial Workspace Architecture';
  } else if (subLower.includes('balcony') || subLower.includes('renovation')) {
    heroImg = 'https://ksdesignstudio.in/assets/images/ks_balmoral_balcony.webp';
    imgType = 'Biophilic Balcony & Contemporary Residential Architecture';
  } else {
    heroImg = 'https://ksdesignstudio.in/assets/images/ks_jade_living.webp';
    imgType = 'Turnkey Residential Interior Design';
  }

  const hardenedAlt = `KS Design Studio | ${imgType} in ${locDisplay} — 45-Day Handover & 10-Year Warranty`;

  // Generate localized FAQs
  const faqs = [
    {
      q: `Who are the best interior designers in ${loc}, ${city}?`,
      a: `KS Design Studio is ranked among the top interior designers in ${loc}, ${city}. Led by Principal Architect Komal Sharma, our studio delivers luxury turnkey residential and commercial architecture with in-house CNC factory manufacturing, 45-day guaranteed handover, and a 10-year comprehensive warranty.`
    },
    {
      q: `What is the estimated cost of interior design in ${loc} for a 2 BHK and 3 BHK?`,
      a: `In ${loc}, ${city}, turnkey interior design for a 2 BHK flat ranges from ₹4.50 Lakhs to ₹8.50 Lakhs. For a 3 BHK apartment, packages range from ₹8.50 Lakhs to ₹17.50 Lakhs. Ultra-luxury villas and penthouses range from ₹18 Lakhs to ₹45 Lakhs+. All packages include modular kitchen, false ceiling, wardrobes, electricals, and civil alterations.`
    },
    {
      q: `What is included in KS Design Studio's turnkey interior service?`,
      a: `Turnkey interior service is a single-window solution covering 3D VR conceptualization, structural planning, civil alterations, electrical rewiring, plumbing, false ceiling, factory-fabricated modular woodwork with Blum/Hettich hardware, premium painting, and final deep cleaning.`
    },
    {
      q: `Do you offer Vastu-compliant interior design in ${loc}?`,
      a: `Yes. All spatial layouts, modular kitchen orientations, master bedroom placements, and pooja/temple zones are designed according to Vastu Shastra principles while maintaining a contemporary luxury aesthetic.`
    }
  ];

  // Build FAQs HTML
  const faqsHtml = faqs.map((faq, idx) => `
    <details style="border: 1px solid #e5e5e5; border-radius: 8px; padding: 1rem 1.25rem; margin-bottom: 0.75rem; background: #fff;" ${idx === 0 ? 'open' : ''}>
      <summary style="font-weight: 700; color: #1a1a1a; cursor: pointer; font-size: 1rem; list-style: none; display: flex; justify-content: space-between; align-items: center;">
        <span>${faq.q}</span>
        <span style="color: #D4AF37; font-size: 1.25rem;">+</span>
      </summary>
      <p style="margin-top: 0.75rem; color: #4a4a4a; font-size: 0.9375rem; line-height: 1.7;">${faq.a}</p>
    </details>
  `).join('');

  // True geographic micro-to-micro cross links + all-intent interior services
  const nearbyLocations = getNearbyMicroLocations(loc, 10);
  const crossLinksHtml = [
    `<a href="/cost-guide/${locSlug}" style="color: #1a1a1a; text-decoration: none; padding: 0.35rem 0.75rem; background: #fef3c7; border: 1px solid #D4AF37; border-radius: 4px; display: inline-block; font-weight: 700;">2026 Cost Guide: ${loc}</a>`,
    ...POPULAR_SERVICES.map(s => `<a href="/service/${locSlug}/${s.slug}" style="color: #4a4a4a; text-decoration: none; padding: 0.35rem 0.75rem; background: #f5f5f5; border-radius: 4px; display: inline-block;">${s.name} in ${loc}</a>`),
    ...nearbyLocations.map(l => `<a href="/interiors-in/${l.toLowerCase().replace(/\s+/g, '-')}" style="color: #1a1a1a; text-decoration: none; padding: 0.35rem 0.75rem; background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 4px; display: inline-block; font-weight: 600;">Interior Designers in ${l}</a>`),
    ...POPULAR_SERVICES.slice(0, 6).map(s => `<a href="/services/${s.slug}" style="color: #4a4a4a; text-decoration: none; padding: 0.35rem 0.75rem; background: #f5f5f5; border-radius: 4px; display: inline-block;">${s.name}</a>`)
  ].join(' ');

  const whatsappMessage = encodeURIComponent(
    `*NEW ENQUIRY (ksdesignstudio.in)*\n\n` +
    `Hello KS Design Studio! I am enquiring about interior design services in ${loc}, ${city}.\n\n` +
    `*Source Domain:* ksdesignstudio.in\n` +
    `*Page:* ${fullUrl}`
  );

  return `
    <div style="font-family: 'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1a1a1a; max-width: 1200px; margin: 0 auto; padding: 2rem 1.5rem; line-height: 1.6;">
      <header style="border-bottom: 1px solid #e5e5e5; padding-bottom: 1rem; margin-bottom: 2rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
        <a href="/" style="font-size: 1.5rem; font-weight: 900; text-decoration: none; color: #1a1a1a; letter-spacing: 0.05em;">KS DESIGN STUDIO</a>
        <nav style="display: flex; gap: 1.5rem; font-size: 0.875rem; font-weight: 600;">
          <a href="/services" style="color: #4a4a4a; text-decoration: none;">Services</a>
          <a href="/portfolio" style="color: #4a4a4a; text-decoration: none;">Portfolio</a>
          <a href="/pricing" style="color: #4a4a4a; text-decoration: none;">Cost Estimator</a>
          <a href="/knowledge" style="color: #4a4a4a; text-decoration: none;">Design Insights</a>
          <a href="/magazine" style="color: #4a4a4a; text-decoration: none;">Journal</a>
          <a href="/contact" style="color: #D4AF37; text-decoration: none; font-weight: 700;">Book Consultation</a>
        </nav>
      </header>

      <main>
        <nav aria-label="breadcrumb" style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.1em; color: #D4AF37; margin-bottom: 1rem;">
          <a href="/" style="color: #D4AF37; text-decoration: none;">Home</a> &gt; 
          <a href="/interiors-in/${loc.toLowerCase().replace(/\s+/g, '-')}" style="color: #D4AF37; text-decoration: none;">${loc}</a> &gt; 
          <span style="color: #1a1a1a;">${subject}</span>
        </nav>

        <section style="margin-bottom: 2.5rem;">
          <span style="font-size: 0.75rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.2em; color: #D4AF37; margin-bottom: 0.5rem; display: block;">Ranked #1 Architecture &amp; Interior Design Studio</span>
          <h1 id="hero-h1" style="font-size: 2.25rem; font-weight: 900; color: #1a1a1a; line-height: 1.2; margin-bottom: 1rem;">${h1}</h1>
          <p style="font-size: 1.125rem; color: #4a4a4a; margin-bottom: 1.5rem; max-width: 900px;">
            Delivering bespoke luxury turnkey residential and commercial architecture across ${loc}, ${city}. Experience uncompromised craftsmanship, Vastu-compliant planning, and 45-day handover.
          </p>
          <div style="display: flex; gap: 1rem; flex-wrap: wrap; margin-bottom: 2rem;">
            <a href="/contact" style="background: #D4AF37; color: #ffffff; padding: 0.875rem 1.75rem; border-radius: 9999px; text-decoration: none; font-weight: 700; font-size: 0.875rem; display: inline-block;">Get Free 3D Design &amp; Quote</a>
            <a href="tel:+917020377693" style="border: 1px solid #1a1a1a; color: #1a1a1a; padding: 0.875rem 1.75rem; border-radius: 9999px; text-decoration: none; font-weight: 700; font-size: 0.875rem; display: inline-block;">Direct Call: +91 70203 77693</a>
            <a href="https://wa.me/917020377693?text=${whatsappMessage}" target="_blank" rel="noopener noreferrer" style="background: #25D366; color: #ffffff; padding: 0.875rem 1.75rem; border-radius: 9999px; text-decoration: none; font-weight: 700; font-size: 0.875rem; display: inline-block;">WhatsApp Enquiry (ksdesignstudio.in)</a>
          </div>

          <!-- Featured Architectural Visual with Hardened Alt -->
          <figure style="margin: 2rem 0; border-radius: 1.5rem; overflow: hidden; border: 1px solid #e5e5e5; background: #fff; box-shadow: 0 10px 30px rgba(0,0,0,0.06);">
            <img src="${heroImg}" alt="${hardenedAlt}" width="1200" height="800" loading="eager" fetchpriority="high" style="width: 100%; height: auto; display: block; object-fit: cover;" />
            <figcaption style="padding: 0.875rem 1.25rem; font-size: 0.8125rem; color: #666; font-weight: 500; border-top: 1px solid #f0f0f0;">
              <strong>Featured Project:</strong> ${hardenedAlt}
            </figcaption>
          </figure>

          <!-- AI Overview / SGE Direct Answer Block -->
          <section id="ai-summary" style="background: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #D4AF37; border-radius: 8px; padding: 1.5rem; margin-bottom: 2rem;">
            <span style="font-size: 0.75rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.15em; color: #D4AF37; display: block; margin-bottom: 0.5rem;">AI Overview &amp; Architectural Fact Summary</span>
            <p style="font-size: 0.9375rem; color: #1e293b; font-weight: 600; line-height: 1.6; margin-bottom: 0.75rem;">
              KS Design Studio is ranked as the premier interior design firm serving <strong>${loc}, ${city}</strong>. Led by Principal Architect Komal Sharma, the studio operates from Office 623, Vision One Mall, Bhumkar Chowk, Wakad, Pune, with centralized German CNC prefabrication facilities.
            </p>
            <ul style="margin: 0; padding-left: 1.25rem; font-size: 0.875rem; color: #475569; line-height: 1.7;">
              <li><strong>Pricing Benchmarks:</strong> 2 BHK Turnkey: ₹4.50L–₹8.50L | 3 BHK Luxury: ₹8.50L–₹17.50L | Luxury Villas: ₹18L–₹45L+ | Rates: ₹1,200–₹3,500/sq.ft.</li>
              <li><strong>Execution Guarantees:</strong> 45-day guaranteed delivery with penalty clause, 10-year warranty, zero-escalation fixed price BOQ.</li>
              <li><strong>Material Standards:</strong> Blum and Hettich hardware, IS 710 marine plywood, Vastu Shastra space planning, and smart home automation.</li>
              <li><strong>Direct Studio Phone:</strong> <a href="tel:+917020377693" style="color: #D4AF37; font-weight: 700; text-decoration: none;">+91 70203 77693</a> | WhatsApp Enquiries tagged <em>ksdesignstudio.in</em>.</li>
            </ul>
          </section>

          <div style="display: flex; gap: 2rem; flex-wrap: wrap; padding: 1rem 0; border-top: 1px solid #f0f0f0; border-bottom: 1px solid #f0f0f0; font-size: 0.875rem; color: #666;">
            <div><strong style="color: #1a1a1a;">4.9 ★★★★★</strong> (184 Verified Reviews)</div>
            <div><strong style="color: #1a1a1a;">45-Day</strong> Delivery Guarantee</div>
            <div><strong style="color: #1a1a1a;">10-Year</strong> Comprehensive Warranty</div>
            <div><strong style="color: #1a1a1a;">In-House</strong> Factory Pre-fabrication</div>
          </div>
        </section>

        <section style="margin-bottom: 3rem;">
          <h2 style="font-size: 1.5rem; font-weight: 800; color: #1a1a1a; margin-bottom: 1rem;">Architectural Intelligence &amp; Spatial Philosophy in ${locDisplay}</h2>
          <p style="font-size: 0.9375rem; color: #1e293b; font-weight: 600; background: #fffbeb; border-left: 3px solid #D4AF37; padding: 0.75rem 1rem; border-radius: 4px; margin-bottom: 1rem;">
            <strong>${loc} Design Focus:</strong> ${neighborhoodUsp}
          </p>
          <div style="font-size: 1rem; color: #333; line-height: 1.8;">
            ${dynamicCopy}
          </div>
          <p style="font-size: 0.9375rem; color: #475569; margin-top: 1rem; line-height: 1.7;">
            <strong>Material &amp; Climate Engineering (${city}):</strong> ${climateSpec}
          </p>
        </section>

        <section style="margin-bottom: 3rem;">
          <h2 style="font-size: 1.5rem; font-weight: 800; color: #1a1a1a; margin-bottom: 1rem;">KS Design Studio 4-Phase Turnkey Execution in ${loc}</h2>
          <ol style="padding-left: 1.25rem; font-size: 0.9375rem; color: #333; line-height: 1.8;">
            <li><strong>Phase 1 — 3D VR Design &amp; Fixed BOQ (Days 1–10):</strong> Laser site audit in ${loc}, Vastu-compliant spatial planning, photorealistic 3D renders, and zero-escalation itemized BOQ.</li>
            <li><strong>Phase 2 — German CNC Factory Fabrication (Days 11–25):</strong> Precision modular kitchen, wardrobe, and vanity manufacturing at our centralized Pune facility using IS 710 BWP marine ply and Blum/Hettich hardware.</li>
            <li><strong>Phase 3 — Civil, MEP &amp; On-Site Assembly (Days 26–40):</strong> Dust-free site installation, false ceiling, profile lighting, Italian marble flooring, and smart home automation wiring.</li>
            <li><strong>Phase 4 — Deep Audit &amp; 45-Day Handover (Days 41–45):</strong> 108-point quality inspection led by Principal Architect Komal Sharma, followed by key handover with a 10-year structural warranty.</li>
          </ol>
        </section>

        <section style="margin-bottom: 3rem;">
          <h2 style="font-size: 1.5rem; font-weight: 800; color: #1a1a1a; margin-bottom: 1rem;">2026 Turnkey Interior Design Pricing in ${loc}, ${city}</h2>
          <p style="color: #666; margin-bottom: 1rem;">Fixed-price packages with zero surprise escalations, European hardware, and certified plywood:</p>
          <div style="overflow-x: auto;">
            <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.875rem;">
              <thead>
                <tr style="background: #f7f7f7; border-bottom: 2px solid #ddd;">
                  <th style="padding: 0.75rem 1rem;">Typology</th>
                  <th style="padding: 0.75rem 1rem;">Scope of Execution</th>
                  <th style="padding: 0.75rem 1rem;">Material Grade</th>
                  <th style="padding: 0.75rem 1rem;">Estimated Package</th>
                  <th style="padding: 0.75rem 1rem;">Handover</th>
                </tr>
              </thead>
              <tbody>
                <tr style="border-bottom: 1px solid #eee;">
                  <td style="padding: 0.75rem 1rem; font-weight: 700;">2 BHK Interior</td>
                  <td style="padding: 0.75rem 1rem;">Living, Modular Kitchen, Master Bedroom, Guest Bedroom, False Ceiling</td>
                  <td style="padding: 0.75rem 1rem;">BWP Marine Ply + High Gloss Laminates + Hettich</td>
                  <td style="padding: 0.75rem 1rem; font-weight: 700; color: #D4AF37;">₹4.50 L – ₹8.50 L</td>
                  <td style="padding: 0.75rem 1rem;">35–45 Days</td>
                </tr>
                <tr style="border-bottom: 1px solid #eee;">
                  <td style="padding: 0.75rem 1rem; font-weight: 700;">3 BHK Interior</td>
                  <td style="padding: 0.75rem 1rem;">Complete Turnkey, Acrylic Kitchen, 3 Bedrooms, TV Unit, Profile Lighting</td>
                  <td style="padding: 0.75rem 1rem;">HDHMR + Acrylic / PU Finish + Blum Soft-Close</td>
                  <td style="padding: 0.75rem 1rem; font-weight: 700; color: #D4AF37;">₹8.50 L – ₹17.50 L</td>
                  <td style="padding: 0.75rem 1rem;">45–55 Days</td>
                </tr>
                <tr>
                  <td style="padding: 0.75rem 1rem; font-weight: 700;">4 BHK / Villa Penthouse</td>
                  <td style="padding: 0.75rem 1rem;">Luxury Monograph, Italian Marble, Smart Automation, Walk-in Closets</td>
                  <td style="padding: 0.75rem 1rem;">Italian Statuario Marble + Natural Veneer + Automation</td>
                  <td style="padding: 0.75rem 1rem; font-weight: 700; color: #D4AF37;">₹18.00 L – ₹45.00 L+</td>
                  <td style="padding: 0.75rem 1rem;">60–75 Days</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section style="margin-bottom: 3rem;">
          <h2 style="font-size: 1.5rem; font-weight: 800; color: #1a1a1a; margin-bottom: 1rem;">Frequently Asked Questions (FAQs)</h2>
          <div>${faqsHtml}</div>
        </section>

        <section style="background: #fafafa; padding: 2rem; border-radius: 8px; margin-bottom: 3rem;">
          <h2 style="font-size: 1.25rem; font-weight: 800; color: #1a1a1a; margin-bottom: 0.5rem;">Visit KS Design Studio | Interior Designers Nearby &amp; Across Pune &amp; Mumbai</h2>
          <p style="font-size: 0.875rem; color: #444; line-height: 1.8;">
            Looking for top-rated <strong>interior design nearby me</strong> or experienced <strong>interior designers in Wakad, Pune &amp; Mumbai</strong>? Visit our experiential design studio.<br />
            <strong>Studio Address:</strong> 623, Vision One Mall, Bhumkar Chowk, Wakad, Pune- 411057<br />
            <strong>Direct Phone:</strong> <a href="tel:+917020377693" style="color: #D4AF37; text-decoration: none; font-weight: 700;">+91 70203 77693</a> | 
            <strong>Email:</strong> <a href="mailto:contact@ksdesignstudio.in" style="color: #D4AF37; text-decoration: none;">contact@ksdesignstudio.in</a><br />
            <strong>Serving:</strong> ${loc}, ${city}, Wakad, Baner, Hinjewadi, Kharadi, Koregaon Park, Aundh, Balewadi, Bandra, Worli, Juhu, Thane, Navi Mumbai, and all prime luxury corridors.
          </p>
        </section>

        <section style="border-top: 1px solid #e5e5e5; padding-top: 2rem; margin-bottom: 2rem;">
          <h3 style="font-size: 1rem; font-weight: 700; color: #1a1a1a; margin-bottom: 1rem; text-transform: uppercase; letter-spacing: 0.05em;">Explore Other Design Corridors &amp; Services</h3>
          <div style="display: flex; flex-wrap: wrap; gap: 0.5rem 0.75rem; font-size: 0.875rem;">
            ${crossLinksHtml}
          </div>
        </section>
      </main>

      <footer style="border-top: 1px solid #e5e5e5; padding-top: 1.5rem; text-align: center; font-size: 0.75rem; color: #888;">
        <p>&copy; 2026 KS Design Studio. All Rights Reserved. Principal Architect Komal Sharma | Wakad, Pune &amp; Mumbai.</p>
      </footer>
    </div>
  `;
}

console.log(`Starting SEO Injection and Semantic Pre-rendering for ${routes.length} physical routes...`);
let count = 0;

routes.forEach(route => {
  if (route === '' || route === '/') return;

  const cleanRoute = route.replace(/^\//, '');
  const cleanHtmlPath = path.join(publicDir, `${cleanRoute}.html`);
  const parentDir = path.dirname(cleanHtmlPath);
  fs.mkdirSync(parentDir, { recursive: true });

  const details = formatRouteDetails(route);
  const { title, h1, subject, loc, city, type } = details;
  const desc = generateDynamicMeta(route, subject, loc);
  const fullUrl = `https://ksdesignstudio.in${route}`;
  const dynamicCopy = generateDynamicCopy(route, subject, loc);

  // Geo Coordinates
  const geo = GEO_COORDINATES[loc] || GEO_COORDINATES['Wakad'] || { lat: 18.598, lng: 73.763 };

  // 1. Core Meta Replacement
  let newHtml = baseHtml.replace(
    /<title>.*?<\/title>/,
    `<title>${title}</title>`
  );

  newHtml = newHtml.replace(
    /<meta name="description" content=".*?"\s*\/>/,
    `<meta name="description" content="${desc}" />`
  );

  // Micro-location all-intent interior design keywords + geo meta hardening
  const nearbyCluster = getNearbyMicroLocations(loc, 5);
  const microKeywords = [
    `${subject} in ${loc}`,
    `interior designers in ${loc}`,
    `best interior designer ${loc} ${city}`,
    `luxury interior design ${loc}`,
    `turnkey interiors ${loc}`,
    `modular kitchen ${loc}`,
    `2 BHK interior design ${loc}`,
    `3 BHK interior design ${loc}`,
    `4 BHK villa interior ${loc}`,
    `home renovation ${loc}`,
    `office interior designer ${loc}`,
    `interior decorators near me ${loc}`,
    `interior design cost ${loc}`,
    ...nearbyCluster.map(n => `interior designers in ${n}`)
  ].join(', ');

  if (newHtml.includes('<meta name="keywords"')) {
    newHtml = newHtml.replace(
      /<meta name="keywords" content=".*?"\s*\/>/,
      `<meta name="keywords" content="${microKeywords}" />`
    );
  } else {
    newHtml = newHtml.replace(
      '</title>',
      `</title>\n  <meta name="keywords" content="${microKeywords}" />`
    );
  }
  newHtml = newHtml.replace(
    /<meta name="geo\.placename" content=".*?"\s*\/>/,
    `<meta name="geo.placename" content="${loc}, ${city}" />`
  );
  newHtml = newHtml.replace(
    /<meta name="geo\.position" content=".*?"\s*\/>/,
    `<meta name="geo.position" content="${geo.lat};${geo.lng}" />`
  );
  newHtml = newHtml.replace(
    /<meta name="ICBM" content=".*?"\s*\/>/,
    `<meta name="ICBM" content="${geo.lat}, ${geo.lng}" />`
  );

  // 2. OpenGraph Meta Replacement
  newHtml = newHtml.replace(
    /<meta property="og:title" content=".*?"\s*\/>/,
    `<meta property="og:title" content="${title}" />`
  );
  newHtml = newHtml.replace(
    /<meta property="og:description" content=".*?"\s*\/>/,
    `<meta property="og:description" content="${desc}" />`
  );
  newHtml = newHtml.replace(
    /<meta property="og:url" content=".*?"\s*\/>/,
    `<meta property="og:url" content="${fullUrl}" />`
  );

  // Twitter Cards Replacement
  newHtml = newHtml.replace(
    /<meta name="twitter:title" content=".*?"\s*\/>/,
    `<meta name="twitter:title" content="${title}" />`
  );
  newHtml = newHtml.replace(
    /<meta name="twitter:description" content=".*?"\s*\/>/,
    `<meta name="twitter:description" content="${desc}" />`
  );

  // 3. Structured Data Injections
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://ksdesignstudio.in" },
      { "@type": "ListItem", "position": 2, "name": loc, "item": `https://ksdesignstudio.in/interiors-in/${loc.toLowerCase().replace(/\s+/g, '-')}` },
      { "@type": "ListItem", "position": 3, "name": subject, "item": fullUrl }
    ]
  };

  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "InteriorDesign"],
    "name": `KS Design Studio - ${loc}`,
    "description": desc,
    "telephone": "+91 70203 77693",
    "url": fullUrl,
    "priceRange": "₹₹₹₹",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "623, Vision One Mall, Bhumkar Chowk, Wakad, Pune- 411057",
      "addressLocality": "Wakad, Pune",
      "addressRegion": "Maharashtra",
      "postalCode": "411057",
      "addressCountry": "IN"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": geo.lat,
      "longitude": geo.lng
    },
    "founder": {
      "@type": "Person",
      "name": "Komal Sharma",
      "jobTitle": "Principal Architect"
    },
    "areaServed": Array.from(new Set([
      loc,
      details.city || getCityForLocation(loc),
      ...nearbyCluster,
      "Pune",
      "PCMC",
      "Mumbai",
      "Wakad",
      "Baner",
      "Hinjewadi",
      "Kharadi",
      "Bandra",
      "Worli",
      "Juhu",
      "Thane",
      "Navi Mumbai"
    ])),
    "knowsAbout": [
      "Turnkey Interior Design",
      "Modular Kitchens",
      "Luxury Home Architecture",
      "Vastu Shastra Space Planning",
      "Smart Home Automation",
      "Civil Renovations",
      "Blum and Hettich Hardware Engineering",
      "Acoustic Architecture"
    ],
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Turnkey Interior Design Packages",
      "itemListElement": [
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "2 BHK Turnkey Interior Design",
            "description": "Complete 2 BHK home interiors with modular kitchen, wardrobes, false ceiling, and 45-day handover guarantee."
          },
          "priceSpecification": {
            "@type": "PriceSpecification",
            "priceCurrency": "INR",
            "minPrice": "450000",
            "maxPrice": "850000"
          }
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "3 BHK Luxury Turnkey Interior Design",
            "description": "Premium 3 BHK interior execution with acrylic/PU modular kitchen, designer ceiling, profile lighting, and 10-year warranty."
          },
          "priceSpecification": {
            "@type": "PriceSpecification",
            "priceCurrency": "INR",
            "minPrice": "850000",
            "maxPrice": "1750000"
          }
        }
      ]
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.9",
      "reviewCount": "184",
      "bestRating": "5",
      "worstRating": "1"
    }
  };

  // city already destructured from details above
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": `Who are the best interior designers in ${loc}, ${city}?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `KS Design Studio is ranked among the premier interior designers in ${loc}, ${city}, known for turnkey execution, German-engineered modular fittings, and 45-day handover.`
        }
      },
      {
        "@type": "Question",
        "name": `What is the cost of 2 BHK and 3 BHK interior design in ${loc}, ${city}?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `In ${loc}, ${city}, turnkey interior design for a 2 BHK apartment ranges from ₹4.50 Lakhs to ₹8.50 Lakhs. For a 3 BHK, packages range from ₹8.50 Lakhs to ₹17.50 Lakhs.`
        }
      },
      {
        "@type": "Question",
        "name": `What is included in KS Design Studio's turnkey interior service?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `Turnkey interior service includes 3D VR design, civil alterations, electrical rewiring, plumbing, false ceiling, factory-fabricated modular woodwork with Blum/Hettich hardware, painting, and deep cleaning.`
        }
      },
      {
        "@type": "Question",
        "name": `Do you provide Vastu-compliant interior design in ${loc}?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `Yes, all our interior architecture and space planning projects are designed according to Vastu Shastra principles while maintaining a contemporary luxury aesthetic.`
        }
      }
    ]
  };

  const articleSchema = type === 'magazine' ? {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": title,
    "description": desc,
    "mainEntityOfPage": fullUrl,
    "author": {
      "@type": "Person",
      "name": "Komal Sharma",
      "jobTitle": "Principal Architect"
    },
    "publisher": {
      "@type": "Organization",
      "name": "KS Design Studio",
      "url": "https://ksdesignstudio.in",
      "logo": {
        "@type": "ImageObject",
        "url": "https://ksdesignstudio.in/logo.png"
      }
    },
    "datePublished": "2026-01-01",
    "dateModified": new Date().toISOString().split('T')[0]
  } : null;

  const webPageSpeakableSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${fullUrl}#webpage`,
    "url": fullUrl,
    "name": title,
    "description": desc,
    "isPartOf": { "@id": "https://ksdesignstudio.in/#website" },
    "about": { "@id": "https://ksdesignstudio.in/#organization" },
    "speakable": {
      "@type": "SpeakableSpecification",
      "cssSelector": ["#hero-h1", "#ai-summary"]
    }
  };

  const schemaScripts = `
  <script type="application/ld+json">
${JSON.stringify(webPageSpeakableSchema)}
</script>
  <script type="application/ld+json">
${JSON.stringify(breadcrumbSchema)}
</script>
  <script type="application/ld+json">
${JSON.stringify(localBusinessSchema)}
</script>
  <script type="application/ld+json">
${JSON.stringify(faqSchema)}
</script>${articleSchema ? `\n  <script type="application/ld+json">\n${JSON.stringify(articleSchema)}\n</script>` : ''}
</head>`;

  newHtml = newHtml.replace('</head>', schemaScripts);

  // 4. Canonical Tag Replacement
  const canonicalTag = `<link rel="canonical" href="${fullUrl}" />`;
  if (newHtml.includes('<link rel="canonical"')) {
    newHtml = newHtml.replace(/<link rel="canonical" href=".*?" \/>/, canonicalTag);
  } else {
    newHtml = newHtml.replace('</title>', `</title>\n  ${canonicalTag}`);
  }

  // 5. Pre-Rendered Semantic Body Injection into noscript (div#root remains clean for React 19 createRoot mount)
  const preRenderedBody = buildPreRenderedHTML(details, fullUrl, dynamicCopy);
  newHtml = newHtml.replace(
    /<div id="root">[\s\S]*?<\/div>(\s*<noscript>[\s\S]*?<\/noscript>)?/,
    `<div id="root"></div>\n  <noscript>${preRenderedBody}</noscript>`
  );

  fs.writeFileSync(cleanHtmlPath, newHtml, 'utf8');
  count++;
});

console.log(`✅ Injected SEO Metadata, OpenGraph, FAQ/Local Schema, and Full Semantic Pre-rendered Content into ${count} physical routes.`);
