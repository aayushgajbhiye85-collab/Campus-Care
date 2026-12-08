import { useEffect, useState } from 'react';
import {
  CATEGORY_ROUTING,
  DEFAULT_STUDENT_PROFILE,
  INITIAL_LOST_FOUND,
  INITIAL_NOTICES,
  INITIAL_PLACEMENTS,
  INITIAL_PREP_MODULES,
  INITIAL_TICKETS,
  PRIORITY_SLA_HOURS,
} from '../data/initialData';
import {
  ApplicationStage,
  CampusNotice,
  CampusTicket,
  IssueCategory,
  LostFoundItem,
  LostFoundKind,
  NoticeCategory,
  OpportunityType,
  PlacementOpportunity,
  PrepModule,
  StudentProfile,
  TicketPriority,
  TicketStatus,
  UserRole,
} from '../types/campus';

const STORAGE_KEY = 'campus_care_state_v1';

interface CampusCareState {
  tickets: CampusTicket[];
  lostFound: LostFoundItem[];
  placements: PlacementOpportunity[];
  prepModules: PrepModule[];
  notices: CampusNotice[];
  studentProfile: StudentProfile;
  upvotedTicketIds: string[];
}

const LEGACY_IMAGE_MAP = new Map(
  INITIAL_LOST_FOUND.filter((item) => item.imageUrl).map((item) => [item.id, item.imageUrl])
);

function loadInitialState(): CampusCareState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CampusCareState>;
      if (
        Array.isArray(parsed.tickets) &&
        Array.isArray(parsed.lostFound) &&
        Array.isArray(parsed.placements) &&
        Array.isArray(parsed.prepModules)
      ) {
        const normalizedTickets = parsed.tickets.map((t) => ({
          ...t,
          upvotes: typeof t.upvotes === 'number' ? t.upvotes : 1,
          timeline: Array.isArray(t.timeline) ? t.timeline : [],
        }));

        const normalizedLostFound = parsed.lostFound.map((item) => {
          if (
            item.imageUrl &&
            item.imageUrl.startsWith('/src/assets/images/') &&
            LEGACY_IMAGE_MAP.has(item.id)
          ) {
            return { ...item, imageUrl: LEGACY_IMAGE_MAP.get(item.id) };
          }
          return item;
        });

        const initialPlacementsById = new Map(INITIAL_PLACEMENTS.map((p) => [p.id, p]));
        const normalizedPlacements = parsed.placements.map((opp) => {
          const seed = initialPlacementsById.get(opp.id);
          return {
            ...opp,
            minCgpa: opp.minCgpa ?? seed?.minCgpa,
            eligibleBranches: opp.eligibleBranches ?? seed?.eligibleBranches,
          };
        });

        return {
          tickets: normalizedTickets,
          lostFound: normalizedLostFound,
          placements: normalizedPlacements,
          prepModules: parsed.prepModules,
          notices: Array.isArray(parsed.notices) ? parsed.notices : INITIAL_NOTICES,
          studentProfile:
            parsed.studentProfile &&
            typeof parsed.studentProfile.branch === 'string' &&
            typeof parsed.studentProfile.cgpa === 'number'
              ? parsed.studentProfile
              : DEFAULT_STUDENT_PROFILE,
          upvotedTicketIds: Array.isArray(parsed.upvotedTicketIds)
            ? parsed.upvotedTicketIds
            : [],
        };
      }
    }
  } catch {
    // Fallback to initial seed data if localStorage is unavailable or corrupted
  }
  return {
    tickets: INITIAL_TICKETS,
    lostFound: INITIAL_LOST_FOUND,
    placements: INITIAL_PLACEMENTS,
    prepModules: INITIAL_PREP_MODULES,
    notices: INITIAL_NOTICES,
    studentProfile: DEFAULT_STUDENT_PROFILE,
    upvotedTicketIds: [],
  };
}

export interface NewTicketInput {
  title: string;
  category: IssueCategory;
  building: string;
  room: string;
  description: string;
  priority: TicketPriority;
  reportedBy: string;
  reporterEmail: string;
}

export interface NewLostFoundInput {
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
}

export interface NewOpportunityInput {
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
}

export interface NewNoticeInput {
  title: string;
  message: string;
  category: NoticeCategory;
  postedBy: string;
}

export function useCampusStore() {
  const [state, setState] = useState<CampusCareState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  const createTicket = (input: NewTicketInput): CampusTicket => {
    const now = new Date().toISOString();
    const routing = CATEGORY_ROUTING[input.category];
    const slaHours = PRIORITY_SLA_HOURS[input.priority];
    const randomSuffix = Math.floor(1000 + Math.random() * 8999);
    const id = `TKT-2026-${randomSuffix}`;

    const newTicket: CampusTicket = {
      id,
      title: input.title.trim(),
      category: input.category,
      building: input.building.trim(),
      room: input.room.trim(),
      description: input.description.trim(),
      priority: input.priority,
      status: 'not_started',
      department: routing.department,
      assignedTo: routing.defaultTechnician,
      slaHours,
      reportedBy: input.reportedBy.trim(),
      reporterEmail: input.reporterEmail.trim(),
      upvotes: 1,
      createdAt: now,
      updatedAt: now,
      timeline: [
        {
          id: `log-${Date.now()}`,
          timestamp: now,
          actor: 'Automated Ticketing System',
          role: 'system',
          status: 'not_started',
          message: `Ticket auto-routed to ${routing.department} (${slaHours}h SLA target). Assigned to ${routing.defaultTechnician}.`,
        },
      ],
    };

    setState((prev) => ({
      ...prev,
      tickets: [newTicket, ...prev.tickets],
      upvotedTicketIds: [id, ...prev.upvotedTicketIds],
    }));

    return newTicket;
  };

  const updateTicketStatus = (
    ticketId: string,
    nextStatus: TicketStatus,
    actor: string,
    role: UserRole,
    note: string,
    assignedTo?: string
  ) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => {
        if (t.id !== ticketId) return t;
        const statusLabel =
          nextStatus === 'not_started'
            ? 'Not Started Yet'
            : nextStatus === 'in_progress'
            ? 'Work Going On'
            : 'Completed';
        const message = note.trim() || `Official tracker updated to ${statusLabel}.`;
        return {
          ...t,
          status: nextStatus,
          assignedTo: assignedTo?.trim() || t.assignedTo,
          updatedAt: now,
          timeline: [
            ...t.timeline,
            {
              id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              timestamp: now,
              actor,
              role,
              status: nextStatus,
              message,
            },
          ],
        };
      }),
    }));
  };

  const toggleTicketUpvote = (ticketId: string) => {
    setState((prev) => {
      const alreadyUpvoted = prev.upvotedTicketIds.includes(ticketId);
      return {
        ...prev,
        upvotedTicketIds: alreadyUpvoted
          ? prev.upvotedTicketIds.filter((id) => id !== ticketId)
          : [...prev.upvotedTicketIds, ticketId],
        tickets: prev.tickets.map((t) =>
          t.id === ticketId
            ? { ...t, upvotes: Math.max(0, t.upvotes + (alreadyUpvoted ? -1 : 1)) }
            : t
        ),
      };
    });
  };

  const addTicketComment = (
    ticketId: string,
    actor: string,
    role: UserRole,
    message: string
  ) => {
    const trimmed = message.trim();
    if (!trimmed) return;
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => {
        if (t.id !== ticketId) return t;
        return {
          ...t,
          updatedAt: now,
          timeline: [
            ...t.timeline,
            {
              id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              timestamp: now,
              actor: actor.trim() || (role === 'admin' ? 'Campus Admin Desk' : 'Student Follow-up'),
              role,
              status: t.status,
              message: trimmed,
            },
          ],
        };
      }),
    }));
  };

  const deleteTicket = (ticketId: string) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.filter((t) => t.id !== ticketId),
      upvotedTicketIds: prev.upvotedTicketIds.filter((id) => id !== ticketId),
    }));
  };

  const addLostFoundItem = (input: NewLostFoundInput): LostFoundItem => {
    const now = new Date().toISOString();
    const newItem: LostFoundItem = {
      id: `LF-${Math.floor(200 + Math.random() * 799)}`,
      kind: input.kind,
      title: input.title.trim(),
      category: input.category.trim(),
      location: input.location.trim(),
      date: input.date,
      description: input.description.trim(),
      imageUrl: input.imageUrl,
      contactName: input.contactName.trim(),
      contactPhone: input.contactPhone.trim(),
      contactEmail: input.contactEmail.trim(),
      status: 'open',
      createdAt: now,
    };

    setState((prev) => ({
      ...prev,
      lostFound: [newItem, ...prev.lostFound],
    }));

    return newItem;
  };

  const toggleLostFoundStatus = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      lostFound: prev.lostFound.map((item) =>
        item.id === itemId
          ? { ...item, status: item.status === 'open' ? 'claimed' : 'open' }
          : item
      ),
    }));
  };

  const deleteLostFoundItem = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      lostFound: prev.lostFound.filter((item) => item.id !== itemId),
    }));
  };

  const updatePlacementApplication = (
    opportunityId: string,
    stage: ApplicationStage,
    notes?: string,
    interviewDate?: string
  ) => {
    setState((prev) => ({
      ...prev,
      placements: prev.placements.map((opp) =>
        opp.id === opportunityId
          ? {
              ...opp,
              stage,
              notes: notes !== undefined ? notes : opp.notes,
              interviewDate: interviewDate !== undefined ? interviewDate : opp.interviewDate,
            }
          : opp
      ),
    }));
  };

  const addOpportunity = (input: NewOpportunityInput): PlacementOpportunity => {
    const newOpp: PlacementOpportunity = {
      id: `PLC-${Math.floor(300 + Math.random() * 699)}`,
      company: input.company.trim(),
      role: input.role.trim(),
      type: input.type,
      location: input.location.trim(),
      compensation: input.compensation.trim(),
      eligibility: input.eligibility.trim(),
      minCgpa: input.minCgpa,
      eligibleBranches: input.eligibleBranches,
      deadline: input.deadline,
      skills: input.skills,
      description: input.description.trim(),
      stage: 'Not Applied',
    };
    setState((prev) => ({
      ...prev,
      placements: [newOpp, ...prev.placements],
    }));
    return newOpp;
  };

  const togglePrepTopic = (moduleId: string, topicId: string) => {
    setState((prev) => ({
      ...prev,
      prepModules: prev.prepModules.map((mod) =>
        mod.id !== moduleId
          ? mod
          : {
              ...mod,
              topics: mod.topics.map((topic) =>
                topic.id === topicId ? { ...topic, completed: !topic.completed } : topic
              ),
            }
      ),
    }));
  };

  const addPrepTopic = (moduleId: string, title: string, resourceNote: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      prepModules: prev.prepModules.map((mod) =>
        mod.id !== moduleId
          ? mod
          : {
              ...mod,
              topics: [
                ...mod.topics,
                {
                  id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                  title: trimmed,
                  resourceNote: resourceNote.trim() || 'Personal study milestone',
                  completed: false,
                  isCustom: true,
                },
              ],
            }
      ),
    }));
  };

  const deletePrepTopic = (moduleId: string, topicId: string) => {
    setState((prev) => ({
      ...prev,
      prepModules: prev.prepModules.map((mod) =>
        mod.id !== moduleId
          ? mod
          : {
              ...mod,
              topics: mod.topics.filter((t) => t.id !== topicId),
            }
      ),
    }));
  };

  const updateStudentProfile = (profile: StudentProfile) => {
    setState((prev) => ({
      ...prev,
      studentProfile: profile,
    }));
  };

  const addNotice = (input: NewNoticeInput): CampusNotice => {
    const notice: CampusNotice = {
      id: `NTC-${Math.floor(10 + Math.random() * 89)}`,
      title: input.title.trim(),
      message: input.message.trim(),
      category: input.category,
      postedBy: input.postedBy.trim() || 'Campus Operations Desk',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      notices: [notice, ...prev.notices],
    }));
    return notice;
  };

  const deleteNotice = (noticeId: string) => {
    setState((prev) => ({
      ...prev,
      notices: prev.notices.filter((n) => n.id !== noticeId),
    }));
  };

  const resetDemoData = () => {
    const fresh: CampusCareState = {
      tickets: INITIAL_TICKETS,
      lostFound: INITIAL_LOST_FOUND,
      placements: INITIAL_PLACEMENTS,
      prepModules: INITIAL_PREP_MODULES,
      notices: INITIAL_NOTICES,
      studentProfile: DEFAULT_STUDENT_PROFILE,
      upvotedTicketIds: [],
    };
    setState(fresh);
  };

  return {
    tickets: state.tickets,
    lostFound: state.lostFound,
    placements: state.placements,
    prepModules: state.prepModules,
    notices: state.notices,
    studentProfile: state.studentProfile,
    upvotedTicketIds: state.upvotedTicketIds,
    createTicket,
    updateTicketStatus,
    toggleTicketUpvote,
    addTicketComment,
    deleteTicket,
    addLostFoundItem,
    toggleLostFoundStatus,
    deleteLostFoundItem,
    updatePlacementApplication,
    addOpportunity,
    togglePrepTopic,
    addPrepTopic,
    deletePrepTopic,
    updateStudentProfile,
    addNotice,
    deleteNotice,
    resetDemoData,
  };
}
