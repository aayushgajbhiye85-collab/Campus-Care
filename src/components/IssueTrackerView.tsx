import React, { useMemo, useState } from 'react';
import {
  Clock,
  Download,
  Filter,
  MessageSquarePlus,
  Plus,
  Search,
  ShieldCheck,
  ThumbsUp,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  CampusTicket,
  IssueCategory,
  TicketPriority,
  TicketStatus,
  UserRole,
} from '../types/campus';
import {
  OfficialTrackerStepper,
  PriorityText,
  StatusLabel,
  getStatusLabel,
} from './StatusIndicator';

interface IssueTrackerViewProps {
  tickets: CampusTicket[];
  upvotedTicketIds: string[];
  role: UserRole;
  selectedTicketId: string | null;
  onSelectTicket: (id: string) => void;
  onOpenReportModal: () => void;
  onToggleUpvote: (ticketId: string) => void;
  onAddComment: (ticketId: string, actor: string, role: UserRole, message: string) => void;
  onDeleteTicket: (ticketId: string) => void;
  onUpdateStatus: (
    ticketId: string,
    nextStatus: TicketStatus,
    actor: string,
    role: UserRole,
    note: string,
    assignedTo?: string
  ) => void;
}

type SortOption = 'newest' | 'upvotes' | 'priority';

const CATEGORIES: ('All' | IssueCategory)[] = [
  'All',
  'Electrical & Fans',
  'Classroom Maintenance',
  'Water & Plumbing',
  'Wi-Fi & Network',
  'Cleanliness & Sanitation',
];

const PRIORITY_RANK: Record<TicketPriority, number> = {
  Urgent: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function IssueTrackerView({
  tickets,
  upvotedTicketIds,
  role,
  selectedTicketId,
  onSelectTicket,
  onOpenReportModal,
  onToggleUpvote,
  onAddComment,
  onDeleteTicket,
  onUpdateStatus,
}: IssueTrackerViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | TicketStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<'All' | IssueCategory>('All');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [technicianInput, setTechnicianInput] = useState('');
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentText, setCommentText] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const counts = useMemo(() => {
    return {
      all: tickets.length,
      not_started: tickets.filter((t) => t.status === 'not_started').length,
      in_progress: tickets.filter((t) => t.status === 'in_progress').length,
      completed: tickets.filter((t) => t.status === 'completed').length,
    };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const filtered = tickets.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && t.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          t.id.toLowerCase().includes(q) ||
          t.title.toLowerCase().includes(q) ||
          t.building.toLowerCase().includes(q) ||
          t.room.toLowerCase().includes(q) ||
          t.reportedBy.toLowerCase().includes(q) ||
          t.department.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'upvotes') return b.upvotes - a.upvotes;
      if (sortBy === 'priority') return PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [tickets, statusFilter, categoryFilter, searchQuery, sortBy]);

  const activeTicket =
    filteredTickets.find((t) => t.id === selectedTicketId) ||
    tickets.find((t) => t.id === selectedTicketId) ||
    filteredTickets[0] ||
    null;

  const handleAdminTransition = (nextStatus: TicketStatus) => {
    if (!activeTicket) return;
    const noteText =
      adminNote.trim() ||
      `Official status updated to ${getStatusLabel(nextStatus)} by Campus Maintenance Admin.`;
    onUpdateStatus(
      activeTicket.id,
      nextStatus,
      'Campus Admin Desk',
      'admin',
      noteText,
      technicianInput.trim() || undefined
    );
    setAdminNote('');
    setTechnicianInput('');
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !commentText.trim()) return;
    onAddComment(
      activeTicket.id,
      commentAuthor.trim() || (role === 'admin' ? 'Campus Admin Desk' : 'Campus Student'),
      role,
      commentText
    );
    setCommentText('');
  };

  const handleExportCsv = () => {
    const headers = [
      'Ticket ID',
      'Title',
      'Category',
      'Building',
      'Room',
      'Priority',
      'Status',
      'Department',
      'Assigned To',
      'SLA Hours',
      'Affected Upvotes',
      'Reported By',
      'Created At',
    ];
    const rows = filteredTickets.map((t) => [
      t.id,
      t.title,
      t.category,
      t.building,
      t.room,
      t.priority,
      getStatusLabel(t.status),
      t.department,
      t.assignedTo,
      t.slaHours,
      t.upvotes,
      t.reportedBy,
      t.createdAt,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCsvCell).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `campus-care-tickets-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Official Issue Tracker & Ticketing
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Automated department routing, student impact confirmation, and live repair verification across Not Started Yet, Work Going On, and Completed stages.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredTickets.length === 0}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={onOpenReportModal}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>New Issue Ticket</span>
          </button>
        </div>
      </div>

      {/* Filter, Sort & Search Toolbar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
          role="tablist"
          aria-label="Filter tickets by official status"
        >
          {(
            [
              { key: 'all', label: `All (${counts.all})` },
              { key: 'not_started', label: `Not Started Yet (${counts.not_started})` },
              { key: 'in_progress', label: `Work Going On (${counts.in_progress})` },
              { key: 'completed', label: `Completed (${counts.completed})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                statusFilter === tab.key
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ticket ID, room, building..."
              className="w-full sm:w-56 pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              aria-label="Search tickets"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'All' | IssueCategory)}
              className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-md text-slate-700 focus:border-blue-600 focus:outline-none"
              aria-label="Filter by category"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-md text-slate-700 focus:border-blue-600 focus:outline-none"
            aria-label="Sort tickets"
          >
            <option value="newest">Sort: Newest</option>
            <option value="upvotes">Sort: Most Affected</option>
            <option value="priority">Sort: Highest Priority</option>
          </select>
        </div>
      </div>

      {/* Main Split Workspace: Ledger Table + Official Tracker Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Ticket Ledger */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Maintenance Queue
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              Showing {filteredTickets.length} of {tickets.length} tickets
            </span>
          </div>

          {filteredTickets.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm font-medium text-slate-800">
                No tickets match the current filter criteria.
              </p>
              <p className="text-xs text-slate-500">
                Try clearing your search query or report a new campus issue.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
                  setCategoryFilter('All');
                  setSearchQuery('');
                }}
                className="px-4 py-2 text-xs font-medium text-blue-700 border border-blue-200 hover:bg-blue-50 rounded-md transition-colors whitespace-nowrap"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {filteredTickets.map((ticket) => {
                const isSelected = activeTicket?.id === ticket.id;
                const isUpvoted = upvotedTicketIds.includes(ticket.id);
                return (
                  <div
                    key={ticket.id}
                    className={`px-5 py-4 transition-colors flex items-start justify-between gap-4 ${
                      isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectTicket(ticket.id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono tabular-nums font-medium text-slate-700">
                          {ticket.id}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{ticket.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {ticket.building}, {ticket.room}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-slate-900 mt-1 leading-snug">
                        {ticket.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1.5">
                        <span>Reported by {ticket.reportedBy}</span>
                        <span aria-hidden="true">·</span>
                        <PriorityText priority={ticket.priority} />
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">SLA {ticket.slaHours}h</span>
                      </div>
                    </button>

                    <div className="shrink-0 flex flex-col items-end gap-2 pt-0.5">
                      <StatusLabel status={ticket.status} />
                      <button
                        type="button"
                        onClick={() => onToggleUpvote(ticket.id)}
                        aria-pressed={isUpvoted}
                        className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-mono tabular-nums rounded border transition-colors ${
                          isUpvoted
                            ? 'bg-blue-50 border-blue-200 text-blue-700 font-semibold'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                        title="Confirm this issue also affects you"
                      >
                        <ThumbsUp className="w-3 h-3" aria-hidden="true" />
                        <span>{ticket.upvotes}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Official Tracker & Admin Resolution Panel */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg overflow-hidden">
          {activeTicket ? (
            <div className="divide-y divide-slate-200">
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono tabular-nums text-xs font-semibold text-blue-700">
                    {activeTicket.id}
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleUpvote(activeTicket.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded border transition-colors ${
                        upvotedTicketIds.includes(activeTicket.id)
                          ? 'bg-blue-50 border-blue-200 text-blue-700'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span className="tabular-nums">
                        {upvotedTicketIds.includes(activeTicket.id) ? 'Confirmed' : 'Me Too'} ({activeTicket.upvotes})
                      </span>
                    </button>
                    <StatusLabel status={activeTicket.status} />
                  </div>
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-slate-900 leading-snug">
                    {activeTicket.title}
                  </h2>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {activeTicket.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-2 text-xs">
                  <div>
                    <span className="text-slate-500 block">Location</span>
                    <span className="font-medium text-slate-900">
                      {activeTicket.building} · {activeTicket.room}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Assigned Unit</span>
                    <span className="font-medium text-slate-900">{activeTicket.department}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Assigned Technician</span>
                    <span className="font-medium text-slate-900">{activeTicket.assignedTo}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Target SLA Window</span>
                    <span className="font-mono tabular-nums font-medium text-slate-900">
                      {activeTicket.slaHours} hours ({activeTicket.priority})
                    </span>
                  </div>
                </div>
              </div>

              {/* Official 3-Step Tracker */}
              <div className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wider">
                    Official Repair Tracker
                  </h3>
                  <span className="text-xs text-slate-500 font-mono tabular-nums">
                    Updated {formatDateTime(activeTicket.updatedAt)}
                  </span>
                </div>
                <OfficialTrackerStepper status={activeTicket.status} />
              </div>

              {/* Admin Resolution Controls (visible in Admin role) */}
              {role === 'admin' ? (
                <div className="p-6 bg-slate-50 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                      <ShieldCheck className="w-4 h-4 text-blue-700" />
                      <span>Admin Resolution Controls</span>
                    </div>
                    {confirmDeleteId === activeTicket.id ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteTicket(activeTicket.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 py-1 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(activeTicket.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Ticket</span>
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label htmlFor="admin-tech" className="block text-xs font-medium text-slate-700 mb-1">
                        Assign / Reassign Technician (optional)
                      </label>
                      <input
                        id="admin-tech"
                        type="text"
                        value={technicianInput}
                        onChange={(e) => setTechnicianInput(e.target.value)}
                        placeholder={activeTicket.assignedTo}
                        className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="admin-note" className="block text-xs font-medium text-slate-700 mb-1">
                        Official Inspection / Repair Log Note
                      </label>
                      <textarea
                        id="admin-note"
                        rows={2}
                        value={adminNote}
                        onChange={(e) => setAdminNote(e.target.value)}
                        placeholder="Document parts replaced, technician dispatch time, or completion verification..."
                        className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleAdminTransition('not_started')}
                        disabled={activeTicket.status === 'not_started'}
                        className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                      >
                        Mark Not Started Yet
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdminTransition('in_progress')}
                        disabled={activeTicket.status === 'in_progress'}
                        className="px-3 py-1.5 text-xs font-medium rounded-md bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                      >
                        Set Work Going On
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdminTransition('completed')}
                        disabled={activeTicket.status === 'completed'}
                        className="px-3 py-1.5 text-xs font-medium rounded-md bg-emerald-700 text-white hover:bg-emerald-800 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                      >
                        Mark Completed
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="px-6 py-3.5 bg-slate-50 flex items-center justify-between gap-3 text-xs text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-slate-500" />
                    <span>Switch to Admin Console in the workspace bar above to update repair status.</span>
                  </span>
                </div>
              )}

              {/* Official Audit Timeline & Follow-up Comments */}
              <div className="p-6 space-y-4">
                <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wider">
                  Official Verification Log
                </h3>
                <ol className="space-y-3">
                  {activeTicket.timeline.map((entry) => (
                    <li
                      key={entry.id}
                      className="text-xs space-y-0.5 pb-3 border-b border-slate-100 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-800">{entry.actor}</span>
                        <span className="font-mono tabular-nums text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" aria-hidden="true" />
                          {formatDateTime(entry.timestamp)}
                        </span>
                      </div>
                      <p className="text-slate-600 leading-relaxed">{entry.message}</p>
                    </li>
                  ))}
                </ol>

                <form onSubmit={handleCommentSubmit} className="pt-3 border-t border-slate-100 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
                    <MessageSquarePlus className="w-3.5 h-3.5 text-slate-500" />
                    <span>Add Follow-up Update</span>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={commentAuthor}
                      onChange={(e) => setCommentAuthor(e.target.value)}
                      placeholder={role === 'admin' ? 'Your name (Admin)' : 'Your name'}
                      className="sm:w-36 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Post a follow-up observation or access note..."
                      className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md text-slate-900 focus:border-blue-600 focus:outline-none"
                      required
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 text-xs font-medium text-white bg-slate-800 hover:bg-slate-900 rounded-md transition-colors whitespace-nowrap shrink-0"
                    >
                      Post
                    </button>
                  </div>
                </form>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-sm text-slate-500">
              Select a ticket from the maintenance queue to inspect its official tracker.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
