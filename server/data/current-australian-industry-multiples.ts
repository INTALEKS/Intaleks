const baseMultiples = [
  ["accommodation-motels-caravan-parks-leasehold", 3.5],
  ["accounting-practices", 3.5],
  ["aged-care", 5.0],
  ["automotive-dealerships", 4.5],
  ["automotive-workshops-mechanical-panel", 2.0],
  ["childcare", 5.0],
  ["cleaning-facilities-management", 3.0],
  ["construction-building", 3.0],
  ["education-training-rto", 3.0],
  ["equipment-hire", 3.5],
  ["financial-planning-mortgage-broking", 3.5],
  ["fitness-gyms", 2.5],
  ["hair-beauty", 2.0],
  ["healthcare-medical-dental-allied-health", 4.0],
  ["hospitality-cafes-restaurants-takeaway", 2.0],
  ["labour-hire-recruitment", 3.5],
  ["logistics-warehousing", 3.0],
  ["manufacturing-engineering", 3.5],
  ["ndis-disability-services", 3.5],
  ["online-retail-e-commerce", 3.0],
  ["professional-services-legal-consulting-marketing", 2.5],
  ["pubs-hotels-leasehold", 4.0],
  ["real-estate-agency-property-management", 3.5],
  ["retail-shopfront", 2.0],
  ["security-services", 3.0],
  ["supermarkets-convenience", 2.5],
  ["technology-it-services-software", 4.0],
  ["trades-electrical-plumbing-air-conditioning", 3.0],
  ["transport-road-freight-courier", 2.5],
  ["waste-environmental-services", 4.0],
  ["wholesale-distribution", 3.5],
  ["other", 2.5],
] as const;

const scoreRanges = [
  ["40-50", 1.0],
  ["30-39", 0.8],
  ["20-29", 0.5],
  ["<20", 0.3],
] as const;

export function getCurrentAustralianIndustryMultiples() {
  return baseMultiples.flatMap(([industry, base]) =>
    scoreRanges.map(([scoreRange, factor]) => ({
      country: "australia",
      industry,
      scoreRange,
      multiple: base * factor,
    })),
  );
}
