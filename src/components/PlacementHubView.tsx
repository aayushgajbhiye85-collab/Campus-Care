import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Calendar,
  CheckSquare,
  Plus,
  Search,
  Square,
  X,
} from 'lucide-react';
import { NewOpportunityInput } from '../hooks/useCampusStore';
import {
  ApplicationStage,
  OpportunityType,
  PlacementOpportunity,
  PrepModule,
  UserRole,
} from '../types/campus';

interface PlacementHubViewProps {
  opportunities: PlacementOpportunity[];
  prepModules: PrepModule[];
  role: UserRole;
  onUpdateApplication: (
    opportunityId: string,
    stage: ApplicationStage,
    notes?: string,
    interviewDate?: string
  ) => void;
  onAddOpportunity: (input: NewOpportunityInput) => void;
  onTogglePrepTopic: (moduleId: string, topicId: string) => void;
}

type HubTab = 'discover' | 'tracker' | 'prep';

const APPLICATION_STAGES: ApplicationStage[] = [
  'Not Applied',
  'Saved',
  'Applied',
  'Online Assessment',
  'Interview',
  'Offer',
];

const TRACKED_STAGES: ApplicationStage[] = [
  'Saved',
  'Applied',
  'Online Assessment',
  'Interview',
  'Offer',
];

export function PlacementHubView({
  opportunities,
  prepModules,
  role,
  onUpdateApplication,
  onAddOpportunity,
  onTogglePrepTopic,
}: PlacementHubViewProps) {
  const [activeTab, setActiveTab] = useState<HubTab>('discover');
  const [typeFilter, setTypeFilter] = useState<'All' | OpportunityType>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingNotes, setEditingNotes] = useState<Record<string, string>>({});
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);

  // Post drive form state
  const [company, setCompany] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [jobType, setJobType] = useState<OpportunityType>('Full-Time');
  const [location, setLocation] = useState('');
  const [compensation, setCompensation] = useState('');
  const [eligibility, setEligibility] = useState('');
  const [deadline, setDeadline] = useState('2026-12-28');
  const [skillsText, setSkillsText] = useState('');
  const [description, setDescription] = useState('');

  const filteredOpportunities = useMemo(() => {
    return opportunities.filter((opp) => {
      if (typeFilter !== 'All' && opp.type !== typeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          opp.company.toLowerCase().includes(q) ||
          opp.role.toLowerCase().includes(q) ||
          opp.location.toLowerCase().includes(q) ||
          opp.skills.some((s) => s.toLowerCase().includes(q));
        if (!matches) return false;
      }
      return true;
    });
  }, [opportunities, typeFilter, searchQuery]);

  const trackedApplications = useMemo(
    () => opportunities.filter((opp) => opp.stage !== 'Not Applied'),
    [opportunities]
  );

  const stageCounts = useMemo(() => {
    return TRACKED_STAGES.map((stage) => ({
      stage,
      count: opportunities.filter((o) => o.stage === stage).length,
    }));
  }, [opportunities]);

  const prepSummary = useMemo(() => {
    const total = prepModules.reduce((acc, m) => acc + m.topics.length, 0);
    const completed = prepModules.reduce(
      (acc, m) => acc + m.topics.filter((t) => t.completed).length,
      0
    );
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, pct };
  }, [prepModules]);

  const handlePostDrive = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !jobRole.trim() || !compensation.trim()) return;
    onAddOpportunity({
      company,
      role: jobRole,
      type: jobType,
      location: location.trim() || 'Bengaluru',
      compensation,
      eligibility: eligibility.trim() || 'All Branches · CGPA >= 7.0',
      deadline,
      skills: skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      description:
        description.trim() || 'Campus recruitment drive managed via Training & Placement Cell.',
    });
    setCompany('');
    setJobRole('');
    setLocation('');
    setCompensation('');
    setEligibility('');
    setSkillsText('');
    setDescription('');
    setIsPostModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Campus Placement Hub
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Discover verified campus drives, track application milestones, and complete structured interview prep.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('discover')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'discover'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Discover Drives ({opportunities.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tracker')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'tracker'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              My Applications ({trackedApplications.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('prep')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'prep'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Prep Checklist ({prepSummary.pct}%)
            </button>
          </div>

          {role === 'admin' && (
            <button
              type="button"
              onClick={() => setIsPostModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Post Drive</span>
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: DISCOVER OPPORTUNITIES */}
      {activeTab === 'discover' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
              {(['All', 'Full-Time', 'Internship', 'PPO Track'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    typeFilter === t
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search company, role, or skill..."
                className="w-full sm:w-72 pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                aria-label="Search placement opportunities"
              />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
            {filteredOpportunities.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                No placement drives match your search.
              </div>
            ) : (
              filteredOpportunities.map((opp) => (
                <div
                  key={opp.id}
                  className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                >
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-slate-900">{opp.company}</span>
                      <span aria-hidden="true">·</span>
                      <span>{opp.type}</span>
                      <span aria-hidden="true">·</span>
                      <span>{opp.location}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-slate-700">
                        Deadline {opp.deadline}
                      </span>
                    </div>

                    <h2 className="text-lg font-semibold text-slate-900">{opp.role}</h2>
                    <p className="text-sm text-slate-600 leading-relaxed">{opp.description}</p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 pt-1">
                      <span className="font-semibold text-emerald-700 font-mono tabular-nums">
                        {opp.compensation}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Eligibility: {opp.eligibility}</span>
                      {opp.skills.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-slate-500">
                            Skills: {opp.skills.join(' / ')}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 shrink-0">
                    <div className="text-xs font-medium text-slate-600">
                      Status:{' '}
                      <span
                        className={`font-semibold ${
                          opp.stage === 'Not Applied'
                            ? 'text-slate-500'
                            : opp.stage === 'Offer'
                            ? 'text-emerald-700'
                            : 'text-blue-700'
                        }`}
                      >
                        {opp.stage}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {opp.stage === 'Not Applied' && (
                        <button
                          type="button"
                          onClick={() => onUpdateApplication(opp.id, 'Saved')}
                          className="px-3 py-2 text-xs font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap"
                        >
                          Save
                        </button>
                      )}
                      {opp.stage === 'Not Applied' || opp.stage === 'Saved' ? (
                        <button
                          type="button"
                          onClick={() => onUpdateApplication(opp.id, 'Applied')}
                          className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap"
                        >
                          Mark Applied
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setActiveTab('tracker')}
                          className="px-4 py-2 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors whitespace-nowrap"
                        >
                          Manage in Tracker
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: APPLICATION TRACKER */}
      {activeTab === 'tracker' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {stageCounts.map((item) => (
              <div
                key={item.stage}
                className="bg-white border border-slate-200 rounded-lg p-4"
              >
                <div className="text-xs text-slate-500">{item.stage}</div>
                <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
                  {item.count}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Active Application Pipeline
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">
                {trackedApplications.length} tracked drives
              </span>
            </div>

            {trackedApplications.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <Briefcase className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-sm font-medium text-slate-800">
                  No applications tracked yet.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('discover')}
                  className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap"
                >
                  Browse Placement Drives
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {trackedApplications.map((opp) => {
                  const noteDraft =
                    editingNotes[opp.id] !== undefined ? editingNotes[opp.id] : opp.notes || '';
                  return (
                    <div key={opp.id} className="p-6 space-y-4">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="font-semibold text-slate-900">{opp.company}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{opp.compensation}</span>
                            <span aria-hidden="true">·</span>
                            <span>{opp.type}</span>
                          </div>
                          <h3 className="text-base font-semibold text-slate-900 mt-1">
                            {opp.role}
                          </h3>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <label className="text-xs text-slate-500 flex items-center gap-2">
                            <span>Stage</span>
                            <select
                              value={opp.stage}
                              onChange={(e) =>
                                onUpdateApplication(
                                  opp.id,
                                  e.target.value as ApplicationStage
                                )
                              }
                              className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-md text-slate-900 focus:border-blue-600 focus:outline-none"
                            >
                              {APPLICATION_STAGES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="text-xs text-slate-500 flex items-center gap-2">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                            <input
                              type="date"
                              value={opp.interviewDate || ''}
                              onChange={(e) =>
                                onUpdateApplication(
                                  opp.id,
                                  opp.stage,
                                  opp.notes,
                                  e.target.value
                                )
                              }
                              className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md text-slate-700 font-mono tabular-nums focus:border-blue-600 focus:outline-none"
                              aria-label={`Next round date for ${opp.company}`}
                            />
                          </label>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <input
                          type="text"
                          value={noteDraft}
                          onChange={(e) =>
                            setEditingNotes((prev) => ({ ...prev, [opp.id]: e.target.value }))
                          }
                          placeholder="Add interview prep notes, OA feedback, or recruiter contact..."
                          className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:bg-white focus:border-blue-600 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => onUpdateApplication(opp.id, opp.stage, noteDraft)}
                          className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
                        >
                          Save Note
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: PREPARATION CHECKLIST */}
      {activeTab === 'prep' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <BookOpen className="w-4 h-4 text-blue-700" />
                <span>Placement Readiness Progress</span>
              </div>
              <p className="text-xs text-slate-600 tabular-nums">
                {prepSummary.completed} of {prepSummary.total} core preparation milestones completed ({prepSummary.pct}%).
              </p>
            </div>
            <div className="w-full sm:w-64">
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-700 transition-all duration-200"
                  style={{ width: `${prepSummary.pct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {prepModules.map((mod) => {
              const doneCount = mod.topics.filter((t) => t.completed).length;
              return (
                <section
                  key={mod.id}
                  className="bg-white border border-slate-200 rounded-lg overflow-hidden"
                >
                  <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs text-slate-500">{mod.category}</div>
                      <h2 className="text-base font-semibold text-slate-900 mt-0.5">
                        {mod.title}
                      </h2>
                    </div>
                    <span className="text-xs font-mono tabular-nums font-semibold text-slate-700">
                      {doneCount}/{mod.topics.length}
                    </span>
                  </div>

                  <div className="divide-y divide-slate-200">
                    {mod.topics.map((topic) => (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => onTogglePrepTopic(mod.id, topic.id)}
                        className="w-full text-left px-5 py-3.5 hover:bg-slate-50 transition-colors flex items-start gap-3"
                      >
                        {topic.completed ? (
                          <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div
                            className={`text-sm font-medium ${
                              topic.completed ? 'text-slate-400 line-through' : 'text-slate-900'
                            }`}
                          >
                            {topic.title}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {topic.resourceNote}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}

      {/* Admin Post Drive Modal */}
      {isPostModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="post-drive-title"
        >
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 id="post-drive-title" className="text-base font-semibold text-slate-900">
                Post Campus Placement Drive
              </h2>
              <button
                type="button"
                onClick={() => setIsPostModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePostDrive} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Company
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g., Stripe"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Role Title
                  </label>
                  <input
                    type="text"
                    value={jobRole}
                    onChange={(e) => setJobRole(e.target.value)}
                    placeholder="e.g., SWE New Grad"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Type
                  </label>
                  <select
                    value={jobType}
                    onChange={(e) => setJobType(e.target.value as OpportunityType)}
                    className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
                  >
                    <option value="Full-Time">Full-Time</option>
                    <option value="Internship">Internship</option>
                    <option value="PPO Track">PPO Track</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Compensation
                  </label>
                  <input
                    type="text"
                    value={compensation}
                    onChange={(e) => setCompensation(e.target.value)}
                    placeholder="22 LPA CTC"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Deadline
                  </label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Bengaluru / Hybrid"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Skills (comma separated)
                  </label>
                  <input
                    type="text"
                    value={skillsText}
                    onChange={(e) => setSkillsText(e.target.value)}
                    placeholder="React, Go, SQL"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Eligibility
                </label>
                <input
                  type="text"
                  value={eligibility}
                  onChange={(e) => setEligibility(e.target.value)}
                  placeholder="B.Tech CSE / IT · CGPA >= 7.5"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Role summary and hiring round structure..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsPostModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md"
                >
                  Publish Drive
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
