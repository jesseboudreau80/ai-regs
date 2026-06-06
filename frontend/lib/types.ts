export type FrameworkStatus = 'Enacted' | 'Pending' | 'Proposed' | 'Voluntary' | 'Revoked';

export type FrameworkRegion =
  | 'US Federal'
  | 'US State'
  | 'EU'
  | 'UK'
  | 'Asia-Pacific'
  | 'Americas'
  | 'Global';

export type FrameworkCategory =
  | 'Comprehensive AI Law'
  | 'Executive Order'
  | 'Compliance Standard'
  | 'Employment / HR'
  | 'Finance'
  | 'Healthcare'
  | 'Content / Safety'
  | 'Transparency / Disclosure'
  | 'Enforcement Action'
  | 'Principles-Based Framework'
  | 'Sector-Specific'
  | 'Emerging Framework';

export interface Framework {
  id: string;
  name: string;
  jurisdiction: string;
  region: FrameworkRegion;
  category: FrameworkCategory;
  status: FrameworkStatus;
  effectiveDate: string | null;
  complianceDeadline: string | null;
  appliesTo: string;
  keyRequirements: string;
  penalties: string;
  summary: string;
  sourceUrl: string;
  lastUpdated: string;
  tags: string[];
}

export interface FeedItem {
  title: string;
  source: string;
  date: string;
  url: string;
  summary: string;
  jurisdiction: string;
}
