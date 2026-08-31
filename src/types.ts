export type NavPage = 'home' | 'about' | 'projects' | 'services' | 'industries' | 'contact' | 'admin';

export interface Project {
  id: string;
  title: string;
  category: 'Tenant Improvements' | 'Office' | 'Retail' | 'Restaurant' | 'Industrial' | 'Commercial Renovation' | string;
  location: string;
  description: string;
  scopeOfWork: string[];
  heroImage: string;
  gallery: string[];
  sqFt?: string;
  featured?: boolean;
  useInHeroSlideshow?: boolean;
}

export interface ServiceItem {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  image: string;
  benefits: string[];
  icon: string;
}

export interface IndustryItem {
  id: string;
  title: string;
  tagline: string;
  shortDescription: string;
  fullDescription: string;
  heroImage: string;
  gallery: string[];
  typicalScopes: string[];
  keyConsiderations: string[];
}

export interface HeroSlide {
  id: string;
  image: string;
  title: string;
  category: string;
  location: string;
  linkText?: string;
}

export interface CompanyDetails {
  name: string;
  tagline: string;
  subheadline: string;
  phone: string;
  email: string;
  address: string;
  hours: {
    weekday: string;
    saturday: string;
    sunday: string;
  };
  social: {
    instagram: string;
    facebook: string;
    linkedin?: string;
    youtube?: string;
  };
  logoType: 'default' | 'custom_image' | 'text_only';
  customLogoUrl?: string;
  customLogoDarkBgUrl?: string;
  customLogoLightBgUrl?: string;
  footerLogoType?: 'default' | 'custom_image' | 'text_only';
  customFooterLogoUrl?: string;
  headerCtaText?: string;
  headerCtaLink?: NavPage;
}

export interface HomeServiceCard {
  id?: string;
  title: string;
  description: string;
  icon?: string;
}

export interface HomeCopy {
  heroHeadline: string;
  heroSubheadline: string;
  heroCtaText: string;
  featuredProjectsTitle: string;
  featuredProjectsSubtitle: string;
  servicesEyebrow?: string;
  servicesTitle: string;
  servicesSubtitle: string;
  servicesCardCtaText?: string;
  homeServiceCards?: HomeServiceCard[];
  industriesTitle: string;
  industriesSubtitle: string;
  aboutPreviewEyebrow?: string;
  aboutPreviewTitle: string;
  aboutPreviewText1: string;
  aboutPreviewText2: string;
  aboutPreviewImage: string;
  aboutPreviewBadge: string;
  aboutPreviewCtaText?: string;
  ctaTitle: string;
  ctaSubtitle: string;
}

export interface AboutCopy {
  pageEyebrow?: string;
  pageTitle: string;
  pageSubtitle: string;
  leaderName: string;
  leaderTitle: string;
  leaderSubtext: string;
  leaderQuote: string;
  leaderBio1: string;
  leaderBio2: string;
  leaderImage: string;
  leaderHighlight1Title?: string;
  leaderHighlight1Subtitle?: string;
  leaderHighlight2Title?: string;
  leaderHighlight2Subtitle?: string;
  leaderDirectPhone?: string;
  leaderDirectEmail?: string;
  whoWeAreEyebrow?: string;
  whoWeAreTitle: string;
  whoWeAreText1: string;
  whoWeAreText2: string;
  whoWeAreImage: string;
  whoWeAreStat1Number?: string;
  whoWeAreStat1Label?: string;
  whoWeAreStat2Number?: string;
  whoWeAreStat2Label?: string;
  missionEyebrow?: string;
  missionTitle: string;
  missionText: string;
  missionImage: string;
  missionFeature1Title?: string;
  missionFeature1Text?: string;
  missionFeature2Title?: string;
  missionFeature2Text?: string;
  whyEyebrow?: string;
  whyTitle?: string;
  whySubtitle?: string;
  whyPillars: {
    number: string;
    title: string;
    description: string;
  }[];
}

export interface StorageSettings {
  cloudflareR2Domain: string;
  cloudflareBucketName: string;
  cloudflareAccountId: string;
  cloudflareAccessKeyId?: string;
  cloudflareSecretAccessKey?: string;
  storageNotes: string;
}

export interface EmailTemplateSettings {
  autoReplyEnabled: boolean;
  subject: string;
  headline: string;
  subHeadline: string;
  responsePromiseText: string;
  contactPhone: string;
  contactEmail: string;
  officeLocation: string;
  footerText: string;
  adminNotificationSubjectPrefix: string;
  adminRecipientEmail: string;
  resendApiKey?: string;
  resendFromEmail?: string;
}

export interface ProjectsCopy {
  pageEyebrow: string;
  pageTitle: string;
  pageSubtitle: string;
  categories?: string[];
}

export interface ContactCopy {
  pageEyebrow: string;
  pageTitle: string;
  pageSubtitle: string;
  officeCardTitle: string;
  officeCardDescription: string;
  badgeTitle: string;
  badgeSubtitle: string;
  formTitle: string;
  formSubtitle: string;
  formNameLabel?: string;
  formNamePlaceholder?: string;
  formCompanyLabel?: string;
  formCompanyPlaceholder?: string;
  formEmailLabel?: string;
  formEmailPlaceholder?: string;
  formPhoneLabel?: string;
  formPhonePlaceholder?: string;
  formProjectTypeLabel?: string;
  formSqFtLabel?: string;
  formSqFtPlaceholder?: string;
  formMessageLabel?: string;
  formMessagePlaceholder?: string;
  formSubmitButtonText: string;
  projectTypes?: string[];
  successTitle?: string;
  successMessage?: string;
  successResetButtonText?: string;
}

export interface CmsNavItem {
  id: string; // 'home' | 'hero' | 'about' | 'projects' | 'services' | 'industries' | 'contact' | 'branding' | 'email_templates' | 'storage_deploy'
  label: string;
  showCount?: boolean;
}

export interface SiteContentData {
  company: CompanyDetails;
  heroSlides: HeroSlide[];
  heroSlideshowInterval?: number;
  projects: Project[];
  services: ServiceItem[];
  industries: IndustryItem[];
  homeCopy: HomeCopy;
  aboutCopy: AboutCopy;
  projectsCopy?: ProjectsCopy;
  contactCopy?: ContactCopy;
  cmsNavItems?: CmsNavItem[];
  storageSettings: StorageSettings;
  emailTemplates: EmailTemplateSettings;
  lastUpdated: string;
}

export interface ContactSubmission {
  name: string;
  email: string;
  phone: string;
  projectType: string;
  message: string;
}
