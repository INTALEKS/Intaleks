"use client";

import { useEffect } from "react";
import Link from "next/link";

import { Filter, Loader2 } from "lucide-react";

import { useValuationMultiples } from "@/app/hooks/useValuationMultiples";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface CountryIndustrySelectorProps {
  country: string;
  industry: string;
  customMultiple: string;
  onCountryChange: (value: string) => void;
  onIndustryChange: (value: string) => void;
  onCustomMultipleChange: (value: string) => void;
}

const countries = [
  { value: "australia", label: "🇦🇺 Australia" },
];

const industries = [
  { value: "accommodation-motels-caravan-parks-leasehold", label: "Accommodation (Motels & Caravan Parks - Leasehold)" },
  { value: "accounting-practices", label: "Accounting Practices" },
  { value: "aged-care", label: "Aged Care" },
  { value: "automotive-dealerships", label: "Automotive Dealerships" },
  { value: "automotive-workshops-mechanical-panel", label: "Automotive Workshops (Mechanical & Panel)" },
  { value: "childcare", label: "Childcare" },
  { value: "cleaning-facilities-management", label: "Cleaning & Facilities Management" },
  { value: "construction-building", label: "Construction & Building" },
  { value: "education-training-rto", label: "Education & Training (RTO)" },
  { value: "equipment-hire", label: "Equipment Hire" },
  { value: "financial-planning-mortgage-broking", label: "Financial Planning & Mortgage Broking" },
  { value: "fitness-gyms", label: "Fitness & Gyms" },
  { value: "hair-beauty", label: "Hair & Beauty" },
  { value: "healthcare-medical-dental-allied-health", label: "Healthcare (Medical / Dental / Allied Health)" },
  { value: "hospitality-cafes-restaurants-takeaway", label: "Hospitality (Cafes / Restaurants / Takeaway)" },
  { value: "labour-hire-recruitment", label: "Labour Hire & Recruitment" },
  { value: "logistics-warehousing", label: "Logistics & Warehousing" },
  { value: "manufacturing-engineering", label: "Manufacturing & Engineering" },
  { value: "ndis-disability-services", label: "NDIS & Disability Services" },
  { value: "online-retail-e-commerce", label: "Online Retail & E-commerce" },
  { value: "professional-services-legal-consulting-marketing", label: "Professional Services (Legal / Consulting / Marketing)" },
  { value: "pubs-hotels-leasehold", label: "Pubs & Hotels (Leasehold)" },
  { value: "real-estate-agency-property-management", label: "Real Estate Agency & Property Management" },
  { value: "retail-shopfront", label: "Retail (Shopfront)" },
  { value: "security-services", label: "Security Services" },
  { value: "supermarkets-convenience", label: "Supermarkets & Convenience" },
  { value: "technology-it-services-software", label: "Technology (IT Services / Software)" },
  { value: "trades-electrical-plumbing-air-conditioning", label: "Trades (Electrical / Plumbing / Air Conditioning)" },
  { value: "transport-road-freight-courier", label: "Transport (Road Freight & Courier)" },
  { value: "waste-environmental-services", label: "Waste & Environmental Services" },
  { value: "wholesale-distribution", label: "Wholesale & Distribution" },
  { value: "other", label: "Other" },
];

const legacyIndustries = [
  { value: "construction", label: "Construction (saved draft)" },
  { value: "finance", label: "Finance (saved draft)" },
  { value: "healthcare", label: "Healthcare (saved draft)" },
  { value: "hospitality", label: "Hospitality (saved draft)" },
  { value: "manufacturing", label: "Manufacturing (saved draft)" },
  { value: "professional", label: "Professional Services (saved draft)" },
  { value: "retail", label: "Retail (saved draft)" },
  { value: "service", label: "Service (saved draft)" },
  { value: "technology", label: "Technology (saved draft)" },
  { value: "wholesale", label: "Wholesale (saved draft)" },
];

export function CountryIndustrySelector({ country, industry, customMultiple, onCountryChange, onIndustryChange, onCustomMultipleChange }: CountryIndustrySelectorProps) {
  const { getMultiple, hasMultiple, isLoading = false } = useValuationMultiples();
  const availableIndustries = industry && !industries.some((option) => option.value === industry)
    ? [...industries, ...legacyIndustries.filter((option) => option.value === industry)]
    : industries;
  const selectedIndustryLabel = availableIndustries.find((option) => option.value === industry)?.label ?? industry;

  // Get the multiple for current country/industry from database
  const dbMultiple = getMultiple(country, industry);
  const defaultMultiple = dbMultiple || 4.0;

  // Update custom multiple when country/industry changes
  useEffect(() => {
    // Always sync to the new base multiple when country/industry changes
    onCustomMultipleChange(String(defaultMultiple));
  }, [country, industry, defaultMultiple, onCustomMultipleChange]);

  return (
    <div className="mb-4">
      <div className="relative my-2">
        <Filter size={15} className="absolute left-0 top-1" />

        <div className="ml-[27px] grid w-[calc(100%-27px)] grid-cols-1 gap-3 sm:grid-cols-2 md:ml-[calc(35%+1.3rem)] md:w-[calc(65%-1.3rem)]">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium">Country</label>
            <Select value={country} onValueChange={onCountryChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Country" />
              </SelectTrigger>
              <SelectContent>
                {countries.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium">Industry</label>
            <Select value={industry} onValueChange={onIndustryChange} disabled={isLoading}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select Industry" />
              </SelectTrigger>
              <SelectContent>
                {availableIndustries.map((i) => {
                  // Get base multiple from database for this country/industry
                  const baseMultiple = getMultiple(country, i.value) || 4.0;
                  return (
                    <SelectItem key={i.value} value={i.value}>
                      {i.label} (Base: {baseMultiple}x)
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 p-4 rounded-lg mb-4 border border-blue-200">
        <div className="flex items-end gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">Valuation Multiple {isLoading && <Loader2 className="inline w-3 h-3 animate-spin ml-2" />}</label>
            <div className="flex items-center gap-2">
              <input type="number" value={customMultiple} onChange={(e) => onCustomMultipleChange(e.target.value)} placeholder={String(defaultMultiple)} className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" step="0.1" min="0" disabled={isLoading} />
              <span className="text-sm text-gray-600">x</span>
            </div>
            <p className="text-xs text-gray-600 mt-2">
              {hasMultiple(country, industry) ? (
                <>
                  Base multiple for <strong>{selectedIndustryLabel}</strong> in <strong className="capitalize">{country}</strong>: <strong>{defaultMultiple}x</strong>
                  <br />
                  <span className="text-gray-500">Note: Final multiple will be adjusted based on your questionnaire score (×1.0, ×0.8, ×0.5, or ×0.3)</span>
                </>
              ) : (
                <>
                  Default base for <strong>{selectedIndustryLabel}</strong>: <strong>{defaultMultiple}x</strong>. Adjust if needed.
                  <br />
                  <span className="text-gray-500">Note: Final multiple will be adjusted based on your questionnaire score</span>
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      <p className="text-sm text-gray-600">
        Please choose the right country and industry and this directly affects the{" "}
        <Link href="/#valuation-multiple" className="underline cursor-pointer font-medium text-black">
          valuation multiple
        </Link>{" "}
        and the final valuation document.
      </p>
    </div>
  );
}
