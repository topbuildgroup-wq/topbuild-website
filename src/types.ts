export type ServiceSector = 'base-building' | 'tenant-improvements' | 'industrial' | 'retail' | 'pre-construction';

export interface CommercialService {
  id: string;
  number: string;
  sector: ServiceSector;
  title: string;
  shortDesc: string;
  fullDesc: string;
  keyDeliverables: string[];
  typicalTimeline: string;
  typicalSqFt: string;
  subTradesManaged: string[];
  image: string;
}

export interface CommercialProject {
  id: string;
  title: string;
  clientCategory: string;
  sector: ServiceSector;
  location: string;
  sqFt: string;
  completionYear: string;
  budgetBand: string;
  heroImage: string;
  galleryImages: string[];
  scopeHighlights: string[];
  architect: string;
  challengeSolution: {
    challenge: string;
    solution: string;
  };
  keyMetrics: {
    label: string;
    value: string;
  }[];
}

export interface ProcessStep {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  keyOutputs: string[];
  durationEstimate: string;
}

export interface EstimatorInputs {
  projectType: ServiceSector;
  sqFt: number;
  finishLevel: 'standard' | 'executive' | 'custom-flagship';
  hasDemolition: boolean;
  timelineUrgency: 'standard' | 'expedited';
}

export interface EstimatorResult {
  minCost: number;
  maxCost: number;
  costPerSqFtRange: string;
  estimatedWeeks: number;
  requiredPermits: string[];
}

export interface TenderFormData {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  projectType: string;
  siteAddress: string;
  targetStartDate: string;
  estimatedBudget: string;
  approxSqFt: string;
  projectNotes: string;
  attachmentName?: string;
}
