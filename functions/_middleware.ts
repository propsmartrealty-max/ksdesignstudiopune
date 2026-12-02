export const onRequest: PagesFunction = async (context) => {
  const { request, next } = context;
  const url = new URL(request.url);

  // 1. Force HTTPS
  if (url.protocol === 'http:') {
    url.protocol = 'https:';
    return Response.redirect(url.toString(), 301);
  }

  // 2. Canonical Domain Normalization (www -> non-www)
  if (url.hostname === 'www.ksdesignstudio.in') {
    url.hostname = 'ksdesignstudio.in';
    return Response.redirect(url.toString(), 301);
  }

  // 3. Lowercase URL Normalization (for page routes only, never static assets)
  const isStaticAssetPath = /\.(js|css|webp|png|jpe?g|gif|svg|ico|woff2?|ttf|eot|otf|json|xml|txt|pdf|mp4|webm)$/i.test(url.pathname) || url.pathname.startsWith('/assets/');
  if (!isStaticAssetPath && /[A-Z]/.test(url.pathname)) {
    url.pathname = url.pathname.toLowerCase();
    return Response.redirect(url.toString(), 301);
  }

  // 4. Trailing Slash Canonicalization: Enforce clean URLs (without trailing slash)
  // If request has trailing slash (and is not root), redirect 301 to clean URL
  if (!isStaticAssetPath && url.pathname.length > 1 && url.pathname.endsWith('/')) {
    url.pathname = url.pathname.slice(0, -1);
    return Response.redirect(url.toString(), 301);
  }

  // 5. Clean URL Direct Static Fetch:
  // For clean canonical routes (e.g. /interiors-in/wakad), fetch the static .html directly from ASSETS
  if (!isStaticAssetPath && url.pathname !== '/' && context.env && (context.env as any).ASSETS) {
    try {
      const cleanHtmlRequest = new Request(new URL(url.pathname + '.html', url.origin), request);
      const assetResponse = await (context.env as any).ASSETS.fetch(cleanHtmlRequest);
      if (assetResponse.status === 200) {
        const modifiedResponse = new Response(assetResponse.body, assetResponse);
        modifiedResponse.headers.set('Content-Type', 'text/html; charset=utf-8');
        modifiedResponse.headers.set('X-XSS-Protection', '1; mode=block');
        modifiedResponse.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
        modifiedResponse.headers.set('X-Content-Type-Options', 'nosniff');
        modifiedResponse.headers.set('X-Frame-Options', 'SAMEORIGIN');
        modifiedResponse.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
        return modifiedResponse;
      }
    } catch (e) {
      // Fall through to standard pipeline
    }
  }

  const response = await next();

  // 6. SPA Routing Fallback for Client-Side Routes:
  // If asset server returns 404 on an HTML route, serve root index.html (/) with 200 so React Router handles it
  if (response.status === 404 && !isStaticAssetPath && context.env && (context.env as any).ASSETS) {
    try {
      const spaRequest = new Request(new URL('/', url.origin), { method: 'GET', headers: request.headers });
      const spaResponse = await (context.env as any).ASSETS.fetch(spaRequest);
      if (spaResponse.status === 200) {
        const modifiedResponse = new Response(spaResponse.body, { status: 200, headers: spaResponse.headers });
        modifiedResponse.headers.set('Content-Type', 'text/html; charset=utf-8');
        return modifiedResponse;
      }
    } catch (e) {
      // Fall through
    }
  }

  const modifiedResponse = new Response(response.body, response);

  // 7. Advanced Serverless Security Posture
  modifiedResponse.headers.set('X-XSS-Protection', '1; mode=block');
  modifiedResponse.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  modifiedResponse.headers.set('X-Content-Type-Options', 'nosniff');
  modifiedResponse.headers.set('X-Frame-Options', 'SAMEORIGIN');
  modifiedResponse.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // High-Performance Cache Control for immutable assets
  if (url.pathname.startsWith('/assets/')) {
    modifiedResponse.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  }

  // 8. Cloudflare HTMLRewriter: Peak Detailing Edge Personalization & Wealth Indexing
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("text/html")) {
    const city = (request.cf?.city || "Pune") as string;
    
    // Hyper-Personalized Wealth-Index Logic
    const ultraLuxuryMarkets = ["Koregaon Park", "Kalyani Nagar", "Viman Nagar", "Baner", "Aundh", "Magarpatta", "Boat Club Road"];
    const premiumMarkets = ["Wakad", "Hinjewadi", "Kharadi", "Pimple Saudagar", "Balewadi", "Kothrud", "Bavdhan"];
    
    let wealthIntentString = "bespoke, A-grade home narratives";
    let subIntentString = "We turn architectural volumes into personal sanctuaries for the elite.";
    
    if (ultraLuxuryMarkets.includes(city)) {
        wealthIntentString = "ultra-luxury penthouses & imported Italian marble aesthetics";
        subIntentString = "Exclusive architectural masterpieces crafted for high-net-worth patrons.";
    } else if (premiumMarkets.includes(city)) {
        wealthIntentString = "premium 2BHK/3BHK turnkey solutions & smart modular kitchens";
        subIntentString = "Optimized spatial layouts with uncompromising premium finishings.";
    }
    
    return new HTMLRewriter()
      .on('span#edge-visitor-city', {
        element(element) {
          element.setInnerContent(city);
        }
      })
      .on('span#edge-wealth-intent', {
        element(element) {
          element.setInnerContent(wealthIntentString);
        }
      })
      .on('span#edge-sub-intent', {
        element(element) {
          element.setInnerContent(subIntentString);
        }
      })
      .transform(modifiedResponse);
  }

  return modifiedResponse;
};
