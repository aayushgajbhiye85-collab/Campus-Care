import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  Building2,
  Mail,
  Phone,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  CAMPUS_HERO_IMAGE,
  CAMPUS_HELPLINE_DIRECTORY,
} from '../data/initialData';
import { NewNoticeInput } from '../hooks/useCampusStore';
import {
  CampusNotice,
  CampusTicket,
  LostFoundItem,
  NavSection,
  NoticeCategory,
  PlacementOpportunity,
  PrepModule,
  UserRole,
} from '../types/campus';
import { StatusLabel } from './StatusIndicator';

interface OverviewViewProps {
  tickets: CampusTicket[];
  lostFound: LostFoundItem[];
  placements: PlacementOpportunity[];
  prepModules: PrepModule[];
  notices: CampusNotice[];
  role: UserRole;
  onNavigate: (section: NavSection) => void;
  onSelectTicket: (ticketId: string) => void;
  onOpenReportModal: () => void;
  onAddNotice: (input: NewNoticeInput) => void;
  onDeleteNotice: (noticeId: string) => void;
}

const NOTICE_CATEGORIES: NoticeCategory[] = [
  'Maintenance',
  'Placement',
  'Safety',
  'General',
];

export function OverviewView({
  tickets,
  lostFound,
  placements,
  prepModules,
  notices,
  role,
  onNavigate,
  onSelectTicket,
  onOpenReportModal,
  onAddNotice,
  onDeleteNotice,
}: OverviewViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [isAddingNotice, setIsAddingNotice] = useState(false);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeMessage, setNoticeMessage] = useState('');
  const [noticeCategory, setNoticeCategory] = useState<NoticeCategory>('Maintenance');

  const notStartedCount = tickets.filter((t) => t.status === 'not_started').length;
  const inProgressCount = tickets.filter((t) => t.status === 'in_progress').length;
  const completedCount = tickets.filter((t) => t.status === 'completed').length;
  const activeLostFoundCount = lostFound.filter((i) => i.status === 'open').length;
  const activeAppsCount = placements.filter((p) => p.stage !== 'Not Applied').length;

  const prepDone = prepModules.reduce(
    (sum, mod) => sum + mod.topics.filter((t) => t.completed).length,
    0
  );
  const prepTotal = prepModules.reduce((sum, mod) => sum + mod.topics.length, 0);

  const handlePublishNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeMessage.trim()) return;
    onAddNotice({
      title: noticeTitle,
      message: noticeMessage,
      category: noticeCategory,
      postedBy: 'Campus Operations Admin',
    });
    setNoticeTitle('');
    setNoticeMessage('');
    setIsAddingNotice(false);
  };

  return (
    <div className="space-y-8">
      {/* 2-Column Hero Split with Balanced Alignment */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="text-xs font-medium text-slate-500">
              Smart Campus Operations · Facilities, Recovery & Placements
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight [text-wrap:balance] max-w-2xl">
              Report campus repairs, recover lost gear, and track placement drives in one place.
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
              Every broken fan, classroom fault, water leak, or Wi-Fi drop enters an automated ticketing queue with a live Official Tracker showing whether repairs are Not Started Yet, Work Going On, or Completed.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenReportModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Report Campus Issue</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tickets')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open Official Tracker</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[240px] bg-slate-100 border-t lg:border-t-0 lg:border-l border-slate-200">
          {!heroImgFailed ? (
            <img
              src={CAMPUS_HERO_IMAGE}
              alt="Modern university engineering campus courtyard with glass and stone academic buildings"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full lg:h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-slate-500 bg-gradient-to-br from-slate-100 to-slate-200">
              <Building2 className="w-10 h-10 mb-2 text-slate-400" />
              <span className="text-sm font-medium">Campus Operations Quad</span>
            </div>
          )}
        </div>
      </section>

      {/* Campus Notices & Facility Advisories */}
      <section
        aria-label="Campus Notices and Advisories"
        className="bg-white border border-slate-200 rounded-lg overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-blue-700" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900">
              Campus Advisories & Noticeboard
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              ({notices.length})
            </span>
          </div>
          {role === 'admin' && (
            <button
              type="button"
              onClick={() => setIsAddingNotice((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAddingNotice ? 'Close Form' : 'Post Advisory'}</span>
            </button>
          )}
        </div>

        {role === 'admin' && isAddingNotice && (
          <form
            onSubmit={handlePublishNotice}
            className="p-5 bg-slate-50 border-b border-slate-200 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={noticeTitle}
                onChange={(e) => setNoticeTitle(e.target.value)}
                placeholder="Advisory headline..."
                className="sm:col-span-2 px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:border-blue-600 focus:outline-none"
                required
              />
              <select
                value={noticeCategory}
                onChange={(e) => setNoticeCategory(e.target.value as NoticeCategory)}
                className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:border-blue-600 focus:outline-none"
                aria-label="Advisory category"
              >
                {NOTICE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <input
                type="text"
                value={noticeMessage}
                onChange={(e) => setNoticeMessage(e.target.value)}
                placeholder="Details (affected buildings, timings, or student instructions)..."
                className="flex-1 px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:border-blue-600 focus:outline-none"
                required
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                Publish Notice
              </button>
            </div>
          </form>
        )}

        {notices.length === 0 ? (
          <div className="px-6 py-5 text-xs text-slate-500">
            No active campus advisories right now.
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {notices.map((notice) => (
              <div
                key={notice.id}
                className="px-6 py-4 flex items-start justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`font-semibold ${
                        notice.category === 'Safety'
                          ? 'text-red-700'
                          : notice.category === 'Maintenance'
                          ? 'text-amber-700'
                          : notice.category === 'Placement'
                          ? 'text-blue-700'
                          : 'text-slate-700'
                      }`}
                    >
                      {notice.category}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-slate-500">{notice.postedBy}</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900">
                    {notice.title}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {notice.message}
                  </p>
                </div>
                {role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => onDeleteNotice(notice.id)}
                    className="p-1.5 text-slate-400 hover:text-red-700 rounded-md transition-colors shrink-0"
                    aria-label={`Remove advisory ${notice.title}`}
                    title="Remove advisory"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Full-Width 4-Column Operational KPI Strip */}
      <section
        aria-label="Campus Operations Summary"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <button
          type="button"
          onClick={() => onNavigate('tickets')}
          className="text-left bg-white border border-slate-200 hover:border-slate-300 rounded-lg p-5 transition-colors"
        >
          <div className="text-xs font-medium text-slate-500">Active Maintenance Queue</div>
          <div className="text-3xl font-bold text-slate-900 font-mono tabular-nums mt-2">
            {notStartedCount + inProgressCount}
          </div>
          <div className="text-xs text-slate-600 mt-2 tabular-nums">
            {notStartedCount} not started · {inProgressCount} work going on
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('tickets')}
          className="text-left bg-white border border-slate-200 hover:border-slate-300 rounded-lg p-5 transition-colors"
        >
          <div className="text-xs font-medium text-slate-500">Completed Repairs</div>
          <div className="text-3xl font-bold text-emerald-700 font-mono tabular-nums mt-2">
            {completedCount}
          </div>
          <div className="text-xs text-slate-600 mt-2">
            Verified on Official Tracker
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('lost-found')}
          className="text-left bg-white border border-slate-200 hover:border-slate-300 rounded-lg p-5 transition-colors"
        >
          <div className="text-xs font-medium text-slate-500">Open Lost & Found Items</div>
          <div className="text-3xl font-bold text-slate-900 font-mono tabular-nums mt-2">
            {activeLostFoundCount}
          </div>
          <div className="text-xs text-slate-600 mt-2">
            Direct phone & email contact ready
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('placements')}
          className="text-left bg-white border border-slate-200 hover:border-slate-300 rounded-lg p-5 transition-colors"
        >
          <div className="text-xs font-medium text-slate-500">Placement Drives & Prep</div>
          <div className="text-3xl font-bold text-blue-700 font-mono tabular-nums mt-2">
            {placements.length}
          </div>
          <div className="text-xs text-slate-600 mt-2 tabular-nums">
            {activeAppsCount} tracked · {prepDone}/{prepTotal} prep topics done
          </div>
        </button>
      </section>

      {/* Live Previews: Recent Issue Tracker + Lost & Found / Placement Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent Official Tracker */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Recent Campus Issue Tracker
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Click any ticket to inspect its automated dispatch unit and repair stages.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tickets')}
              className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
            >
              View All Tickets
            </button>
          </div>

          <div className="divide-y divide-slate-200">
            {tickets.slice(0, 4).map((ticket) => (
              <button
                key={ticket.id}
                type="button"
                onClick={() => {
                  onSelectTicket(ticket.id);
                  onNavigate('tickets');
                }}
                className="w-full text-left px-6 py-4 hover:bg-slate-50 transition-colors flex items-start justify-between gap-4"
              >
                <div className="min-w-0">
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
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-slate-600">
                      {ticket.upvotes} affected
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900 mt-1">
                    {ticket.title}
                  </div>
                </div>
                <div className="shrink-0 pt-0.5">
                  <StatusLabel status={ticket.status} />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Lost & Found + Placement Quick Feed */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Latest Lost & Found
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('lost-found')}
                className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap"
              >
                Open Board
              </button>
            </div>
            <div className="divide-y divide-slate-200">
              {lostFound.slice(0, 2).map((item) => (
                <div key={item.id} className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`font-semibold ${
                        item.kind === 'lost' ? 'text-red-700' : 'text-emerald-700'
                      }`}
                    >
                      {item.kind === 'lost' ? 'Lost Report' : 'Found Item'}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500">{item.date}</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900">{item.title}</div>
                  <div className="text-xs text-slate-500">{item.location}</div>
                  <div className="flex items-center gap-3 pt-1">
                    <a
                      href={`tel:${item.contactPhone.replace(/\s+/g, '')}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>{item.contactPhone}</span>
                    </a>
                    <a
                      href={`mailto:${item.contactEmail}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:underline"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Email</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Upcoming Placement Drives
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('placements')}
                className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap"
              >
                Placement Hub
              </button>
            </div>
            <div className="divide-y divide-slate-200">
              {placements.slice(0, 2).map((opp) => (
                <button
                  key={opp.id}
                  type="button"
                  onClick={() => onNavigate('placements')}
                  className="w-full text-left p-5 hover:bg-slate-50 transition-colors flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-xs text-slate-500">
                      {opp.company} · {opp.type}
                    </div>
                    <div className="text-sm font-semibold text-slate-900 mt-0.5">
                      {opp.role}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-semibold text-emerald-700 font-mono tabular-nums">
                      {opp.compensation}
                    </div>
                    <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                      Due {opp.deadline}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Campus Essential Helpdesk Directory */}
      <section
        aria-label="Campus Essential Helpdesk Directory"
        className="bg-white border border-slate-200 rounded-lg overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">
            Campus Essential Helpdesk & Emergency Directory
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          {CAMPUS_HELPLINE_DIRECTORY.map((entry) => (
            <div key={entry.unit} className="p-5 space-y-1.5">
              <div className="text-sm font-semibold text-slate-900">{entry.unit}</div>
              <div className="text-xs text-slate-500">{entry.location}</div>
              <a
                href={`tel:${entry.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 text-xs font-mono font-medium text-blue-700 hover:underline pt-1"
              >
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{entry.phone}</span>
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
