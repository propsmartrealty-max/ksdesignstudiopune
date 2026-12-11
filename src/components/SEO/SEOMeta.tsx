import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ALL_MUMBAI_LOCATIONS } from '../../registry/seo_registry';

const SEOMeta: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    // Determine the base path and convert it into a readable title
    const path = location.pathname;
    let title = "KS Design Studio | Luxury Interior Designers Pune & Mumbai";
    let description = "KS Design Studio: Premier luxury turnkey interior designers in Pune & Mumbai (Wakad Studio). Bespoke 2 BHK, 3 BHK, and Villa architecture with 45-day handover.";
    let image = "https://ksdesignstudio.in/assets/webp/hero_foyer-Dmv-Yoj7.webp";

    const isMumbaiLocation = (locStr: string) => {
      return ALL_MUMBAI_LOCATIONS.some(m => m.toLowerCase() === locStr.toLowerCase());
    };

    if (path.startsWith('/magazine/')) {
      title = "Architectural Journal & Design Insights | KS Design Studio";
      description = "Authoritative interior design monographs, cost benchmarks, material breakdowns, and case studies for Pune and Mumbai luxury homes.";
    } else if (path.startsWith('/services/')) {
      const serviceStr = path.split('/')[2]?.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      title = `${serviceStr} in Pune & Mumbai | KS Design Studio`;
      description = `Premier ${serviceStr} services across Pune and Mumbai. German CNC manufacturing, turnkey execution, 10-year warranty, and 45-day handover.`;
    } else if (path.startsWith('/interiors-in/')) {
      const locStr = path.split('/')[2]?.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      const city = isMumbaiLocation(locStr) ? 'Mumbai' : 'Pune';
      const candidateTitle = `Luxury Interior Designers in ${locStr}, ${city} | KS Design Studio`;
      title = candidateTitle.length <= 60 ? candidateTitle : `Luxury Interior Designers in ${locStr} | KS Design Studio`;
      description = `Award-winning turnkey interior design in ${locStr}, ${city}. Specializing in luxury 2 BHK, 3 BHK, and Villa interiors with 45-day guaranteed handover.`;
    } else if (path.startsWith('/cost-guide/')) {
      const locStr = path.split('/')[2]?.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      const city = isMumbaiLocation(locStr) ? 'Mumbai' : 'Pune';
      const candidateTitle = `Interior Design Cost in ${locStr}, ${city} | KS Design Studio`;
      title = candidateTitle.length <= 60 ? candidateTitle : `Interior Design Cost in ${locStr} | KS Design Studio`;
      description = `Complete 2026 interior design cost guide for 2 BHK, 3 BHK, and luxury villas in ${locStr}, ${city}. Transparent pricing from ₹4.50 Lakhs.`;
    } else if (path.startsWith('/builder/')) {
      const builderStr = path.split('/')[2]?.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      title = `Interior Design for ${builderStr} | KS Design Studio`;
      description = `Turnkey luxury interior design packages tailored for ${builderStr} residential developments across Pune and Mumbai.`;
    } else if (path.startsWith('/service/')) {
      const locStr = path.split('/')[2]?.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      const srvStr = path.split('/')[3]?.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      const city = isMumbaiLocation(locStr || '') ? 'Mumbai' : 'Pune';
      const candidate = `${srvStr} in ${locStr}, ${city} | KS Design Studio`;
      title = candidate.length <= 60 ? candidate : `${srvStr} in ${locStr} | KS Design Studio`;
      description = `Expert ${srvStr} in ${locStr}, ${city} by KS Design Studio. Factory-finished modulars, 45-day handover, and 10-year warranty.`;
    } else if (path.startsWith('/interiors-at/')) {
      const projStr = path.split('/')[2]?.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      title = `Interior Design for ${projStr} | KS Design Studio`;
      description = `Bespoke turnkey 2 BHK, 3 BHK & luxury interiors for ${projStr}. Vastu-compliant planning and German CNC finish.`;
    } else if (path === '/portfolio') {
      title = `Luxury Interior Portfolio | KS Design Studio`;
      description = `Explore completed 2 BHK, 3 BHK, villa, and commercial interior projects across Pune and Mumbai by KS Design Studio.`;
    } else if (path === '/services') {
      title = `Turnkey Interior Services Pune & Mumbai | KS Design Studio`;
      description = `End-to-end residential and commercial interior design, modular kitchens, wardrobes, and renovations in Pune & Mumbai.`;
    } else if (path === '/pricing') {
      title = `2026 Interior Cost Calculator Pune & Mumbai | KS Design Studio`;
      description = `Instant 2 BHK, 3 BHK, and Villa interior design cost estimator for Pune and Mumbai. Transparent fixed-price BOQ.`;
    } else if (path === '/about') {
      title = `About KS Design Studio | Principal Architect Komal Sharma`;
      description = `Meet KS Design Studio led by Principal Architect Komal Sharma in Wakad, Pune — serving Pune & Mumbai luxury residences.`;
    } else if (path === '/contact') {
      title = `Book Interior Design Consultation | KS Design Studio`;
      description = `Schedule a free 3D design consultation at KS Design Studio, 623 Vision One Mall, Wakad, Pune or call +91 70203 77693.`;
    } else if (path === '/design-ideas') {
      title = `Luxury Interior Design Ideas | KS Design Studio`;
      description = `Curated living room, modular kitchen, bedroom, and wardrobe design ideas for modern Pune & Mumbai homes.`;
    } else if (path === '/knowledge') {
      title = `Interior Design Knowledge Hub | KS Design Studio`;
      description = `Architectural standards, Vastu planning guides, lighting lux benchmarks, and material checklists by KS Design Studio.`;
    }

    // Update standard tags
    document.title = title;

    // Update Canonical Link dynamically on client-side navigation
    const canonicalUrl = `https://ksdesignstudio.in${path === '/' ? '' : path.replace(/\/+$/, '')}`;
    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);
    
    // Update or create Meta Tags
    const setMetaTag = (name: string, content: string, isProperty = false) => {
      const selector = isProperty ? `meta[property="${name}"]` : `meta[name="${name}"]`;
      let tag = document.querySelector(selector);
      if (!tag) {
        tag = document.createElement('meta');
        if (isProperty) {
          tag.setAttribute('property', name);
        } else {
          tag.setAttribute('name', name);
        }
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    setMetaTag('description', description);
    const activeLoc = path.startsWith('/interiors-in/') || path.startsWith('/cost-guide/') || path.startsWith('/service/')
      ? (path.split('/')[2]?.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) || 'Pune & Mumbai')
      : 'Pune & Mumbai';
    setMetaTag('keywords', `interior designers in ${activeLoc}, best interior designer ${activeLoc}, luxury interior design ${activeLoc}, turnkey interiors ${activeLoc}, modular kitchen ${activeLoc}, 2 BHK interior design ${activeLoc}, 3 BHK interior design ${activeLoc}, home renovation ${activeLoc}, office interior designer ${activeLoc}, interior design cost ${activeLoc}, interior design nearby me, interior designers in pune, interior designers in mumbai, ks design studio`);
    
    // Google Site Name & App Identification
    setMetaTag('og:site_name', 'KS Design Studio', true);
    setMetaTag('application-name', 'KS Design Studio');
    setMetaTag('apple-mobile-web-app-title', 'KS Design Studio');

    // Open Graph
    setMetaTag('og:title', title, true);
    setMetaTag('og:description', description, true);
    setMetaTag('og:image', image, true);
    setMetaTag('og:url', `https://ksdesignstudio.in${path}`, true);
    setMetaTag('og:type', 'website', true);

    // Twitter Cards
    setMetaTag('twitter:card', 'summary_large_image');
    setMetaTag('twitter:title', title);
    setMetaTag('twitter:description', description);
    setMetaTag('twitter:image', image);
    
    // Aggressive Indexing Directives (Hardening)
    // Prevent indexing of vault or admin routes, encourage everything else
    if (path.startsWith('/admin') || path.startsWith('/vault')) {
      setMetaTag('robots', 'noindex, nofollow');
      setMetaTag('googlebot', 'noindex, nofollow');
    } else {
      setMetaTag('robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
      setMetaTag('googlebot', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
      setMetaTag('bingbot', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    }

  }, [location.pathname]);

  return null;
};

export default SEOMeta;
