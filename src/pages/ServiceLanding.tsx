import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, CheckCircle, ArrowRight, Star, Settings } from 'lucide-react';
import { generateDynamicCopy, stripHtml } from '../utils/copyEngine';
import { GEO_COORDINATES } from '../registry/seo_registry';
import SEOClusterLinks from '../components/SEO/SEOClusterLinks';
import KnowledgeGraph from '../components/SEO/KnowledgeGraph';
import BreadcrumbSchema from '../components/SEO/BreadcrumbSchema';

const ServiceLanding: React.FC = () => {
  const { serviceName, locationSlug, serviceSlug } = useParams<{ serviceName?: string, locationSlug?: string, serviceSlug?: string }>();
  
  // Format variables
  const rawService = serviceSlug || serviceName || 'interior-design';
  const rawLocation = locationSlug || 'pune';
  
  const formattedService = rawService.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  const formattedLocation = rawLocation.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  
  const geo = GEO_COORDINATES[formattedLocation] || GEO_COORDINATES["Default"];
  
  // Generate deterministic dynamic copy based on URL
  const uniqueCopy = generateDynamicCopy(rawService + rawLocation, formattedService, formattedLocation);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": `What is included in ${formattedService} services in ${formattedLocation}?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `Our ${formattedService} service in ${formattedLocation} includes comprehensive 3D visualization, material selection, custom fabrication, and turnkey execution managed by senior architects.`
        }
      },
      {
        "@type": "Question",
        "name": `How long does a ${formattedService} project take?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Depending on the scale and complexity, execution typically ranges from 45 to 90 days from the design sign-off."
        }
      }
    ]
  };

  const specificServiceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "serviceType": formattedService,
    "provider": {
      "@type": "HomeAndConstructionBusiness",
      "name": "KS Design Studio",
      "image": "https://ksdesignstudio.in/logo.png",
      "telephone": "+91 70203 77693"
    },
    "areaServed": {
      "@type": "City",
      "name": formattedLocation
    },
    "description": stripHtml(uniqueCopy),
    "name": `${formattedService} in ${formattedLocation}`
  };

  const navigate = useNavigate();

  const handleContentClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.tagName === 'A') {
      const href = target.getAttribute('href');
      if (href && href.startsWith('/')) {
        e.preventDefault();
        navigate(href);
      }
    }
  };

  return (
    <div className="pt-32 pb-20 bg-white relative overflow-hidden" itemScope itemType="https://schema.org/Service">
      <BreadcrumbSchema items={[
        { name: 'Home', url: '/' },
        { name: 'Services', url: '/services' },
        { name: `${formattedService} in ${formattedLocation}`, url: window.location.pathname }
      ]} />
      <script type="application/ld+json">
        {JSON.stringify(faqSchema)}
      </script>
      <script type="application/ld+json">
        {JSON.stringify(specificServiceSchema)}
      </script>
      <KnowledgeGraph location={formattedLocation} service={formattedService} />
      <div className="absolute inset-0 architect-grid opacity-5 pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="flex flex-col md:flex-row items-center justify-between mb-20">
          <div className="max-w-2xl">
            <div className="flex items-center space-x-2 text-brass mb-6">
              <Settings size={16} />
              <span className="text-[10px] uppercase font-black tracking-[0.4em]">Expert Service Tier</span>
            </div>
            <h1 className="text-5xl md:text-7xl text-charcoal tracking-tighter mb-8 font-medium" itemProp="name">
              Premium <br /> 
              <span className="italic font-light text-stone-400">{formattedService}</span>
              <br /><span className="text-3xl text-brass">in {formattedLocation}</span>
            </h1>
            <div 
              className="text-charcoal/50 text-xl font-light leading-relaxed mb-10"
              dangerouslySetInnerHTML={{ __html: uniqueCopy }}
              onClick={handleContentClick}
            />
            <div className="flex flex-wrap gap-4">
              <Link to="/contact" className="bg-[#1A1A1A] text-white px-10 py-5 text-[10px] uppercase font-black tracking-widest rounded-full hover:bg-brass transition-all shadow-lg">
                Request Proposal
              </Link>
            </div>
          </div>
          
          <div className="hidden lg:block w-[400px] h-[500px] rounded-[3rem] overflow-hidden relative glass-premium shadow-2xl skew-y-1">
             <img 
               src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200" 
               alt={`${formattedService} in ${formattedLocation} | Bespoke Architecture & Turnkey Execution by KS Design Studio`} 
               className="w-full h-full object-cover opacity-80"
               loading="lazy"
               decoding="async"
               width="1200"
               height="800"
             />
             <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-transparent to-transparent" />
             <div className="absolute bottom-10 left-10">
                <p className="text-white text-xs uppercase font-black tracking-[0.5em]">{formattedService}</p>
             </div>
          </div>
        </div>

        {/* GEO/AEO Optimization Block */}
        <div className="glass-premium p-12 rounded-[3rem] border-white/40 shadow-xl mb-20 max-w-4xl">
          <h2 className="text-2xl mb-8">Intelligence: {formattedService} in {formattedLocation}</h2>
          <div className="space-y-8">
             <div>
                <h3 className="text-sm font-bold uppercase tracking-widest text-charcoal mb-3">What is included in {formattedService}?</h3>
                <p className="text-charcoal/60 text-sm leading-relaxed">Our {formattedService} protocol encompasses end-to-end delivery. From raw spatial mapping and 3D architectural renders to procurement of Italian marble, bespoke lighting installations, and final handover. Everything is managed through our proprietary execution engine.</p>
             </div>
             <div>
                <h3 className="text-sm font-bold uppercase tracking-widest text-charcoal mb-3">Which materials are best for {formattedLocation}'s climate?</h3>
                <p className="text-charcoal/60 text-sm leading-relaxed">For {formattedService}, we mandate marine-grade plywood (BWR/BWP), anti-scratch acrylics, and PU coatings to resist {formattedLocation}'s local weather patterns while maintaining a flawless luxury aesthetic year-round.</p>
             </div>
          </div>
        </div>

        {/* Long-Tail Dominance Section */}
        <div className="pt-20 border-t border-charcoal/5">
          <span className="text-annotation block mb-12">Programmatic SEO Clusters // {formattedService}</span>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-12 gap-y-8">
             {['Baner', 'Balewadi', 'Wakad', 'Hinjewadi', 'Kharadi', 'Kalyani Nagar', 'Koregaon Park', 'Magarpatta'].map((loc, i) => {
               const linkPath = `/interiors-in/${loc.toLowerCase().replace(/\s+/g, '-')}`;
               return (
                 <Link key={i} to={linkPath} className="group cursor-pointer">
                   <p className="text-[11px] font-bold text-charcoal/40 uppercase tracking-widest group-hover:text-brass transition-colors truncate">
                     {formattedService} in {loc}
                   </p>
                   <div className="h-[1px] w-0 bg-brass transition-all duration-500 group-hover:w-full mt-2" />
                 </Link>
               );
             })}
          </div>
        </div>
      </div>
      <SEOClusterLinks currentLocation={formattedLocation} currentService={formattedService} />
    </div>
  );
};

export default ServiceLanding;
