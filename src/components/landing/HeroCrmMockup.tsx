import { MessageCircle, Search } from 'lucide-react';

interface SampleLead {
  name: string;
  phone: string;
  source: 'Facebook' | 'Instagram';
  sourceBadgeClass: string;
  sourceDotClass: string;
  campaign: string;
  ad: string;
  stage: string;
  stageDotColor: string;
  arrived: string;
}

// Clearly labeled example data to illustrate the CRM inbox layout.
const SAMPLE_LEADS: SampleLead[] = [
  {
    name: 'Amina Rahman',
    phone: '+971 50 412 8890',
    source: 'Facebook',
    sourceBadgeClass:
      'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20',
    sourceDotClass: 'bg-blue-600',
    campaign: 'Implants Q4 — Dubai',
    ad: 'Video Testimonial #2',
    stage: 'New',
    stageDotColor: '#3b82f6',
    arrived: '2m ago',
  },
  {
    name: 'Faisal Khalid',
    phone: '+971 55 830 1924',
    source: 'Instagram',
    sourceBadgeClass:
      'bg-pink-50 text-pink-700 ring-1 ring-inset ring-pink-600/20',
    sourceDotClass: 'bg-pink-600',
    campaign: 'Clear Aligners Offer',
    ad: 'Carousel — Before & After',
    stage: 'Interested',
    stageDotColor: '#8b5cf6',
    arrived: '18m ago',
  },
  {
    name: 'Neha Sharma',
    phone: '+91 98204 51209',
    source: 'Facebook',
    sourceBadgeClass:
      'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20',
    sourceDotClass: 'bg-blue-600',
    campaign: 'Weekend Consult Form',
    ad: 'Static Offer Card',
    stage: 'Contacted',
    stageDotColor: '#f59e0b',
    arrived: '1h ago',
  },
  {
    name: 'Tariq Al-Mansoor',
    phone: '+971 52 701 4411',
    source: 'Instagram',
    sourceBadgeClass:
      'bg-pink-50 text-pink-700 ring-1 ring-inset ring-pink-600/20',
    sourceDotClass: 'bg-pink-600',
    campaign: 'Clear Aligners Offer',
    ad: 'Reels — Doctor Q&A',
    stage: 'Sold',
    stageDotColor: '#10b981',
    arrived: 'Yesterday',
  },
];

// Clean HTML & CSS mockup of the CRM leads inbox (no external images).
export function HeroCrmMockup() {
  return (
    <div
      aria-label="Sample preview of the AdLeads CRM leads inbox"
      className="rounded-2xl border border-stone-200/90 bg-white shadow-xl shadow-stone-900/5 overflow-hidden"
    >
      {/* Mockup window top bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-stone-50/80 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-stone-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-stone-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-stone-300" />
          </div>
          <span className="text-xs font-medium text-stone-700">
            Example Workspace — Smile Studio Clinic
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
          Meta Lead Ads connected
        </span>
      </div>

      {/* Mockup toolbar */}
      <div className="flex flex-col gap-3 border-b border-stone-100 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs text-stone-400 sm:w-64">
          <Search className="h-3.5 w-3.5 shrink-0 text-stone-400" aria-hidden="true" />
          <span>Search name, phone, campaign...</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="rounded-md bg-stone-900 px-2.5 py-1 font-medium text-white">
            All stages
          </span>
          <span className="rounded-md border border-stone-200 bg-white px-2.5 py-1 font-medium text-stone-600">
            New
          </span>
          <span className="rounded-md border border-stone-200 bg-white px-2.5 py-1 font-medium text-stone-600">
            Contacted
          </span>
          <span className="rounded-md border border-stone-200 bg-white px-2.5 py-1 font-medium text-stone-600">
            Interested
          </span>
          <span className="rounded-md border border-stone-200 bg-white px-2.5 py-1 font-medium text-stone-600">
            Sold
          </span>
        </div>
      </div>

      {/* Desktop table preview */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-stone-200 bg-stone-50/70 text-[11px] font-medium uppercase tracking-wider text-stone-500">
            <tr>
              <th className="px-4 py-2.5">Lead</th>
              <th className="px-4 py-2.5">Source</th>
              <th className="px-4 py-2.5">Campaign &amp; Ad</th>
              <th className="px-4 py-2.5">Stage</th>
              <th className="px-4 py-2.5 text-right">Follow-up</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {SAMPLE_LEADS.map((lead) => (
              <tr key={lead.name} className="hover:bg-stone-50/60">
                <td className="px-4 py-3">
                  <div className="font-medium text-stone-900">{lead.name}</div>
                  <div className="text-[11px] text-stone-500">{lead.phone}</div>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${lead.sourceBadgeClass}`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${lead.sourceDotClass}`}
                      aria-hidden="true"
                    />
                    {lead.source}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium text-stone-800">{lead.campaign}</div>
                  <div className="text-[11px] text-stone-500">{lead.ad}</div>
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-stone-800 ring-1 ring-inset ring-stone-200">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: lead.stageDotColor }}
                      aria-hidden="true"
                    />
                    {lead.stage}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                    <MessageCircle className="h-3 w-3" aria-hidden="true" />
                    WhatsApp
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card list preview */}
      <div className="divide-y divide-stone-100 md:hidden">
        {SAMPLE_LEADS.slice(0, 3).map((lead) => (
          <div key={lead.name} className="p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-stone-900">{lead.name}</p>
                <p className="text-xs text-stone-500">{lead.phone}</p>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${lead.sourceBadgeClass}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${lead.sourceDotClass}`}
                  aria-hidden="true"
                />
                {lead.source}
              </span>
            </div>
            <p className="text-xs text-stone-600">
              {lead.campaign} · <span className="text-stone-500">{lead.ad}</span>
            </p>
            <div className="flex items-center justify-between pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-stone-800 ring-1 ring-inset ring-stone-200">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: lead.stageDotColor }}
                  aria-hidden="true"
                />
                {lead.stage}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                <MessageCircle className="h-3 w-3" aria-hidden="true" />
                WhatsApp
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Honest caption */}
      <div className="flex items-center justify-between border-t border-stone-100 bg-stone-50/70 px-4 py-2 text-[11px] text-stone-500">
        <span>Sample preview with example leads</span>
        <span>Stage pipeline · Custom fields · Team isolation</span>
      </div>
    </div>
  );
}
