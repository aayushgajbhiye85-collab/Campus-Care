export type NavSection = 'overview' | 'tickets' | 'lost-found' | 'placements';

export type UserRole = 'student' | 'admin';

export type IssueCategory =
  | 'Electrical & Fans'
  | 'Classroom Maintenance'
  | 'Water & Plumbing'
  | 'Wi-Fi & Network'
  | 'Cleanliness & Sanitation';

export type TicketStatus = 'not_started' | 'in_progress' | 'completed';

export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface TicketLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: UserRole | 'system';
  status: TicketStatus;
  message: string;
}

export interface CampusTicket {
  id: string;
  title: string;
  category: IssueCategory;
  building: string;
  room: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  department: string;
  assignedTo: string;
  slaHours: number;
  reportedBy: string;
  reporterEmail: string;
  upvotes: number;
  createdAt: string;
  updatedAt: string;
  timeline: TicketLogEntry[];
}

export type LostFoundKind = 'lost' | 'found';
export type LostFoundStatus = 'open' | 'claimed';

export interface LostFoundItem {
  id: string;
  kind: LostFoundKind;
  title: string;
  category: string;
  location: string;
  date: string;
  description: string;
  imageUrl?: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  status: LostFoundStatus;
  createdAt: string;
}

export type OpportunityType = 'Full-Time' | 'Internship' | 'PPO Track';

export type ApplicationStage =
  | 'Not Applied'
  | 'Saved'
  | 'Applied'
  | 'Online Assessment'
  | 'Interview'
  | 'Offer';

export interface PlacementOpportunity {
  id: string;
  company: string;
  role: string;
  type: OpportunityType;
  location: string;
  compensation: string;
  eligibility: string;
  minCgpa?: number;
  eligibleBranches?: string[];
  deadline: string;
  skills: string[];
  description: string;
  stage: ApplicationStage;
  interviewDate?: string;
  notes?: string;
}

export interface PrepTopic {
  id: string;
  title: string;
  resourceNote: string;
  completed: boolean;
  isCustom?: boolean;
}

export interface PrepModule {
  id: string;
  title: string;
  category: 'DSA & Coding' | 'Core CS' | 'Aptitude & Quant' | 'Behavioral & HR';
  topics: PrepTopic[];
}

export type NoticeCategory = 'Maintenance' | 'Placement' | 'Safety' | 'General';

export interface CampusNotice {
  id: string;
  title: string;
  message: string;
  category: NoticeCategory;
  postedBy: string;
  createdAt: string;
}

export interface StudentProfile {
  branch: string;
  cgpa: number;
}
