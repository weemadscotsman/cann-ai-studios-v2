import { IndustryOption } from './types';
import { Briefcase, Building2, Stethoscope, ShoppingBag, Code, Utensils, Plane, MonitorPlay, Truck, Gavel, Sprout, Landmark } from 'lucide-react';

export const POPULAR_INDUSTRIES: IndustryOption[] = [
  { id: 'tech', name: 'Software & Technology', icon: 'Code', category: 'Tech', description: 'Development, DevOps, IT Support' },
  { id: 'healthcare', name: 'Healthcare & Medical', icon: 'Stethoscope', category: 'Health', description: 'Patient Care, Admin, Research' },
  { id: 'construction', name: 'Construction & Real Estate', icon: 'Building2', category: 'Trade', description: 'Project Mgmt, Safety, Sales' },
  { id: 'retail', name: 'Retail & E-commerce', icon: 'ShoppingBag', category: 'Sales', description: 'Inventory, CX, Logistics' },
  { id: 'marketing', name: 'Marketing & Advertising', icon: 'MonitorPlay', category: 'Creative', description: 'Campaigns, SEO, Content' },
  { id: 'hospitality', name: 'Hospitality & Tourism', icon: 'Utensils', category: 'Service', description: 'Events, Food Service, Travel' },
  { id: 'logistics', name: 'Logistics & Supply Chain', icon: 'Truck', category: 'Ops', description: 'Shipping, Warehousing, Fleet' },
  { id: 'legal', name: 'Legal Services', icon: 'Gavel', category: 'Professional', description: 'Litigation, Contracts, Compliance' },
  { id: 'finance', name: 'Finance & Banking', icon: 'Landmark', category: 'Professional', description: 'Accounting, Trading, Audit' },
  { id: 'agriculture', name: 'Agriculture & Farming', icon: 'Sprout', category: 'Primary', description: 'Crop Mgmt, Livestock, Distrib' },
];

export const ALL_INDUSTRIES_LIST = [
  "Accounting", "Advertising", "Aerospace", "Agriculture", "Agrotech", "Airlines", "Alternative Medicine", "Animation", "Apparel & Fashion", "Architecture", 
  "Artificial Intelligence", "Automotive", "Banking", "Beauty & Cosmetics", "Biotechnology", "Blockchain", "Broadcast Media", "Building Materials", "Business Supplies", "Chemicals", 
  "Civil Engineering", "Cloud Computing", "Commercial Real Estate", "Computer Hardware", "Computer Networking", "Computer Software", "Construction", 
  "Consulting", "Consumer Electronics", "Consumer Goods", "Consumer Services", "Cosmetics", "Cybersecurity", "Dairy", "Defense & Space", "Design", "E-learning", 
  "Education Management", "Electrical Manufacturing", "Electronic Manufacturing", "Emergency Services", "Energy", "Entertainment", "Environmental Services", "Events Services", 
  "Facilities Services", "Farming", "Fashion", "Financial Services", "Fine Art", "Fishery", "Fitness", "Food & Beverages", "Food Production", "Fundraising", "Furniture", 
  "Gambling & Casinos", "Gaming", "Glass, Ceramics & Concrete", "Government Administration", "Graphic Design", "Hardware", "Health, Wellness & Fitness", "Higher Education", 
  "Hospital & Health Care", "Hospitality", "Human Resources", "Import & Export", "Industrial Automation", "Information Services", "Information Technology", 
  "Insurance", "International Affairs", "International Trade", "Internet", "Investment Banking", "Investment Management", "Judiciary", "Law Enforcement", 
  "Law Practice", "Legal Services", "Legislative Office", "Leisure, Travel & Tourism", "Libraries", "Logistics & Supply Chain", "Luxury Goods & Jewelry", 
  "Machinery", "Management Consulting", "Manufacturing", "Maritime", "Market Research", "Marketing & Advertising", "Mechanical Engineering", "Media Production", 
  "Medical Devices", "Medical Practice", "Mental Health Care", "Military", "Mining & Metals", "Motion Pictures & Film", "Museums & Institutions", "Music", 
  "Nanotechnology", "Newspapers", "Non-profit Organization Management", "Oil & Energy", "Online Media", "Outsourcing/Offshoring", "Package/Freight Delivery", 
  "Packaging and Containers", "Paper & Forest Products", "Performing Arts", "Pharmaceuticals", "Philanthropy", "Photography", "Plastics", "Political Organization", 
  "Primary/Secondary Education", "Printing", "Professional Training & Coaching", "Program Development", "Public Policy", "Public Relations", "Public Safety", 
  "Publishing", "Railroad Manufacture", "Ranching", "Real Estate", "Recreational Facilities and Services", "Religious Institutions", "Renewables & Environment", 
  "Research", "Restaurants", "Retail", "Robotics", "SaaS", "Security & Investigations", "Semiconductors", "Shipbuilding", "Sporting Goods", "Sports", 
  "Staffing and Recruiting", "Supermarkets", "Telecommunications", "Textiles", "Think Tanks", "Tobacco", "Translation and Localization", "Transportation", "Trucking", 
  "Utilities", "Venture Capital & Private Equity", "Veterinary", "Warehousing", "Waste Management", "Wholesale", "Wine and Spirits", "Wireless", "Writing and Editing", "Zoology"
];

export const SAMPLE_PROMPTS: Record<string, string[]> = {
  tech: ["Deploy a new microservice to production", "Onboard a junior developer", "Handle a critical server outage"],
  healthcare: ["Patient intake process", "Sterilization protocol for surgery", "Telehealth consultation workflow"],
  construction: ["Site safety inspection", "Subcontractor bidding process", "Material procurement timeline"],
  retail: ["Handling customer returns", "Quarterly inventory audit", "Launching a holiday sale"],
  marketing: ["Social media content calendar creation", "Client onboarding for agency", "PPC campaign setup"],
};