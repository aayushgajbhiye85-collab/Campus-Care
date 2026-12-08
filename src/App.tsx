import { useState } from 'react';
import { Menu, RotateCcw, Shield, User, X } from 'lucide-react';
import { IssueTrackerView } from './components/IssueTrackerView';
import { LostFoundView } from './components/LostFoundView';
import { OverviewView } from './components/OverviewView';
import { PlacementHubView } from './components/PlacementHubView';
import { TicketModal } from './components/TicketModal';
import { NewTicketInput, useCampusStore } from './hooks/useCampusStore';
import { NavSection, UserRole } from './types/campus';

const NAV_ITEMS: { key: NavSection; label: string }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'tickets', label: 'Issue Tracker' },
  { key: 'lost-found', label: 'Lost & Found' },
  { key: 'placements', label: 'Placement Hub' },
];

export default function App() {
  const {
    tickets,
    lostFound,
    placements,
    prepModules,
    notices,
    studentProfile,
    upvotedTicketIds,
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
  } = useCampusStore();

  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [role, setRole] = useState<UserRole>('student');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(
    tickets[0]?.id || null
  );
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const handleCreateTicket = (input: NewTicketInput) => {
    const created = createTicket(input);
    setSelectedTicketId(created.id);
    setActiveSection('tickets');
    showToast(`Ticket ${created.id} created and routed to ${created.department}.`);
  };

  const handleNavigate = (section: NavSection) => {
    setActiveSection(section);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sectionLabel =
    NAV_ITEMS.find((n) => n.key === activeSection)?.label || 'Overview';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 1 row, 3 zones (Brand Wordmark — 4 Nav Links — 1 Primary Action) */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('overview')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 text-left"
          >
            Campus Care
          </button>

          {/* Zone 2: 4 single-line text nav links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNavigate(item.key)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-blue-700 text-slate-900 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsReportModalOpen(true)}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Report Issue
            </button>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="md:hidden p-2 text-slate-600 hover:text-slate-900 rounded-md"
              aria-label="Toggle navigation menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNavigate(item.key)}
                className={`w-full text-left px-3 py-2.5 text-sm font-medium rounded-md ${
                  activeSection === item.key
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Workspace Context & Role Toolbar (Placed below Header per Top Bar Contract) */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-500 flex items-center gap-2">
            <span>Campus Care Portal</span>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-slate-800">{sectionLabel}</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 hidden sm:inline">Workspace Role:</span>
            <div
              className="inline-flex items-center gap-1 p-0.5 bg-slate-100 rounded-md border border-slate-200"
              role="group"
              aria-label="Switch workspace role"
            >
              <button
                type="button"
                onClick={() => setRole('student')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  role === 'student'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <User className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Student View</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('admin')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  role === 'admin'
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Admin Console</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Toast */}
      {toastMessage && (
        <div className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div
            role="status"
            className="bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium px-4 py-3 rounded-md flex items-center justify-between gap-4"
          >
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="text-emerald-700 hover:text-emerald-900"
              aria-label="Dismiss message"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeSection === 'overview' && (
          <OverviewView
            tickets={tickets}
            lostFound={lostFound}
            placements={placements}
            prepModules={prepModules}
            notices={notices}
            role={role}
            onNavigate={handleNavigate}
            onSelectTicket={(id) => setSelectedTicketId(id)}
            onOpenReportModal={() => setIsReportModalOpen(true)}
            onAddNotice={(input) => {
              const created = addNotice(input);
              showToast(`Campus advisory "${created.title}" published.`);
            }}
            onDeleteNotice={(id) => {
              deleteNotice(id);
              showToast('Campus advisory removed.');
            }}
          />
        )}

        {activeSection === 'tickets' && (
          <IssueTrackerView
            tickets={tickets}
            upvotedTicketIds={upvotedTicketIds}
            role={role}
            selectedTicketId={selectedTicketId}
            onSelectTicket={(id) => setSelectedTicketId(id)}
            onOpenReportModal={() => setIsReportModalOpen(true)}
            onToggleUpvote={(id) => toggleTicketUpvote(id)}
            onAddComment={(id, actor, userRole, msg) => {
              addTicketComment(id, actor, userRole, msg);
              showToast(`Follow-up note added to ${id}.`);
            }}
            onDeleteTicket={(id) => {
              deleteTicket(id);
              if (selectedTicketId === id) {
                setSelectedTicketId(null);
              }
              showToast(`Ticket ${id} removed from maintenance queue.`);
            }}
            onUpdateStatus={(id, nextStatus, actor, userRole, note, tech) => {
              updateTicketStatus(id, nextStatus, actor, userRole, note, tech);
              showToast(`Official tracker for ${id} updated.`);
            }}
          />
        )}

        {activeSection === 'lost-found' && (
          <LostFoundView
            items={lostFound}
            onAddItem={(input) => {
              const created = addLostFoundItem(input);
              showToast(`${created.kind === 'lost' ? 'Lost report' : 'Found item'} ${created.id} published.`);
            }}
            onToggleStatus={(id) => toggleLostFoundStatus(id)}
            onDeleteItem={(id) => {
              deleteLostFoundItem(id);
              showToast(`Listing ${id} removed.`);
            }}
          />
        )}

        {activeSection === 'placements' && (
          <PlacementHubView
            opportunities={placements}
            prepModules={prepModules}
            studentProfile={studentProfile}
            role={role}
            onUpdateApplication={updatePlacementApplication}
            onAddOpportunity={(input) => {
              const created = addOpportunity(input);
              showToast(`Placement drive for ${created.company} published.`);
            }}
            onTogglePrepTopic={togglePrepTopic}
            onAddPrepTopic={(moduleId, title, note) => {
              addPrepTopic(moduleId, title, note);
              showToast('Custom study topic added to prep checklist.');
            }}
            onDeletePrepTopic={deletePrepTopic}
            onUpdateStudentProfile={updateStudentProfile}
          />
        )}
      </main>

      {/* Clean Editorial Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            Campus Care — Smart Campus Operations, Maintenance Tracking, Lost & Found, and Placement Hub.
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                showToast('Campus data restored to initial defaults.');
              }}
              className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-800 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Sample Data</span>
            </button>
          </div>
        </div>
      </footer>

      <TicketModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onSubmit={handleCreateTicket}
      />
    </div>
  );
}
