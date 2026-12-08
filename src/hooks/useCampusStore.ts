import { useEffect, useState } from 'react';
import {
  CATEGORY_ROUTING,
  INITIAL_LOST_FOUND,
  INITIAL_PLACEMENTS,
  INITIAL_PREP_MODULES,
  INITIAL_TICKETS,
  PRIORITY_SLA_HOURS,
} from '../data/initialData';
import {
  ApplicationStage,
  CampusTicket,
  IssueCategory,
  LostFoundItem,
  LostFoundKind,
  OpportunityType,
  PlacementOpportunity,
  PrepModule,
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
}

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
        return {
          tickets: parsed.tickets,
          lostFound: parsed.lostFound,
          placements: parsed.placements,
          prepModules: parsed.prepModules,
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
  deadline: string;
  skills: string[];
  description: string;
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

  const resetDemoData = () => {
    const fresh: CampusCareState = {
      tickets: INITIAL_TICKETS,
      lostFound: INITIAL_LOST_FOUND,
      placements: INITIAL_PLACEMENTS,
      prepModules: INITIAL_PREP_MODULES,
    };
    setState(fresh);
  };

  return {
    tickets: state.tickets,
    lostFound: state.lostFound,
    placements: state.placements,
    prepModules: state.prepModules,
    createTicket,
    updateTicketStatus,
    addLostFoundItem,
    toggleLostFoundStatus,
    updatePlacementApplication,
    addOpportunity,
    togglePrepTopic,
    resetDemoData,
  };
}
