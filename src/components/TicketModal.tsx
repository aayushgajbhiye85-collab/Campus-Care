import React, { useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORY_ROUTING, PRIORITY_SLA_HOURS } from '../data/initialData';
import { NewTicketInput } from '../hooks/useCampusStore';
import { IssueCategory, TicketPriority } from '../types/campus';

interface TicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (input: NewTicketInput) => void;
}

const CATEGORIES: IssueCategory[] = [
  'Electrical & Fans',
  'Classroom Maintenance',
  'Water & Plumbing',
  'Wi-Fi & Network',
  'Cleanliness & Sanitation',
];

const PRIORITIES: TicketPriority[] = ['Low', 'Medium', 'High', 'Urgent'];

export function TicketModal({ isOpen, onClose, onSubmit }: TicketModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<IssueCategory>('Electrical & Fans');
  const [building, setBuilding] = useState('');
  const [room, setRoom] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('High');
  const [description, setDescription] = useState('');
  const [reportedBy, setReportedBy] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const autoRoute = CATEGORY_ROUTING[category];
  const autoSla = PRIORITY_SLA_HOURS[priority];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !building.trim() || !room.trim() || !description.trim() || !reportedBy.trim()) {
      setError('Please complete all required issue and location fields.');
      return;
    }

    onSubmit({
      title,
      category,
      building,
      room,
      description,
      priority,
      reportedBy,
      reporterEmail: reporterEmail.trim() || 'student@campus.edu',
    });

    setTitle('');
    setBuilding('');
    setRoom('');
    setDescription('');
    setReportedBy('');
    setReporterEmail('');
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-issue-title"
    >
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="report-issue-title" className="text-lg font-semibold text-slate-900">
              Report Campus Issue
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Automated ticketing routes your request to the responsible maintenance desk.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-md transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          {error && (
            <div className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="issue-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Issue Summary
            </label>
            <input
              id="issue-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Broken ceiling fan in Lecture Hall 302"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="issue-category" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Issue Category
              </label>
              <select
                id="issue-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as IssueCategory)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="issue-priority" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Urgency Level
              </label>
              <select
                id="issue-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TicketPriority)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p} ({PRIORITY_SLA_HOURS[p]}h SLA)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="issue-building" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Building / Hostel
              </label>
              <input
                id="issue-building"
                type="text"
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
                placeholder="e.g., Academic Block B"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                required
              />
            </div>

            <div>
              <label htmlFor="issue-room" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Room / Wing
              </label>
              <input
                id="issue-room"
                type="text"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="e.g., LH-302 or 2F Corridor"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="issue-desc" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Detailed Description
            </label>
            <textarea
              id="issue-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the problem, exact fixture or access point affected, and any safety concern..."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="issue-reporter" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Student Name
              </label>
              <input
                id="issue-reporter"
                type="text"
                value={reportedBy}
                onChange={(e) => setReportedBy(e.target.value)}
                placeholder="Your full name"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                required
              />
            </div>

            <div>
              <label htmlFor="issue-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Campus Email
              </label>
              <input
                id="issue-email"
                type="email"
                value={reporterEmail}
                onChange={(e) => setReporterEmail(e.target.value)}
                placeholder="name@campus.edu"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-md px-4 py-3 text-xs text-slate-600 space-y-1">
            <div className="font-semibold text-slate-800">Automated Dispatch Preview</div>
            <div className="flex flex-wrap items-center gap-2">
              <span>Assigned Unit: {autoRoute.department}</span>
              <span aria-hidden="true">·</span>
              <span>Lead: {autoRoute.defaultTechnician}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Target SLA: {autoSla}h</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Submit Ticket
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
