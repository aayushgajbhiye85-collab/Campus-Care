import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MapPin,
  Package,
  Phone,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { NewLostFoundInput } from '../hooks/useCampusStore';
import { LostFoundItem, LostFoundKind } from '../types/campus';

interface LostFoundViewProps {
  items: LostFoundItem[];
  onAddItem: (input: NewLostFoundInput) => void;
  onToggleStatus: (id: string) => void;
  onDeleteItem: (id: string) => void;
}

const ITEM_CATEGORIES = [
  'Electronics & ID',
  'Accessories & Keys',
  'Personal Gear',
  'Academic Gear',
  'Documents & Books',
];

const STOPWORDS = new Set([
  'with',
  'from',
  'near',
  'that',
  'this',
  'and',
  'the',
  'for',
  'room',
  'floor',
  'campus',
  'block',
]);

function extractKeywords(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !STOPWORDS.has(w))
  );
}

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 800;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function LostFoundView({
  items,
  onAddItem,
  onToggleStatus,
  onDeleteItem,
}: LostFoundViewProps) {
  const [kindFilter, setKindFilter] = useState<'all' | LostFoundKind>('all');
  const [showClaimed, setShowClaimed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Form state
  const [kind, setKind] = useState<LostFoundKind>('lost');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(ITEM_CATEGORIES[0]);
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('2026-12-07');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [formError, setFormError] = useState('');

  // Compute potential matches between open lost and found items
  const potentialMatches = useMemo(() => {
    const openItems = items.filter((i) => i.status === 'open');
    const map = new Map<string, LostFoundItem>();

    for (const item of openItems) {
      const itemWords = extractKeywords(`${item.title} ${item.description}`);
      let bestMatch: LostFoundItem | null = null;
      let bestScore = 0;

      for (const candidate of openItems) {
        if (candidate.id === item.id || candidate.kind === item.kind) continue;
        const candidateWords = extractKeywords(`${candidate.title} ${candidate.description}`);
        let overlap = 0;
        itemWords.forEach((w) => {
          if (candidateWords.has(w)) overlap += 1;
        });
        const sameCategory = candidate.category === item.category ? 1 : 0;
        const score = overlap * 2 + sameCategory;
        if (overlap >= 1 && score > bestScore) {
          bestScore = score;
          bestMatch = candidate;
        }
      }

      if (bestMatch) {
        map.set(item.id, bestMatch);
      }
    }

    return map;
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (kindFilter !== 'all' && item.kind !== kindFilter) return false;
      if (!showClaimed && item.status === 'claimed') return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          item.title.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.contactName.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [items, kindFilter, showClaimed, searchQuery]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setImageUrl(dataUrl);
      setFormError('');
    } catch {
      setFormError('Could not process that image. Please choose a valid PNG or JPG file.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !title.trim() ||
      !location.trim() ||
      !description.trim() ||
      !contactName.trim() ||
      !contactPhone.trim() ||
      !contactEmail.trim()
    ) {
      setFormError('Please fill in item details along with your phone and email so others can reach you.');
      return;
    }

    onAddItem({
      kind,
      title,
      category,
      location,
      date,
      description,
      imageUrl,
      contactName,
      contactPhone,
      contactEmail,
    });

    setTitle('');
    setLocation('');
    setDescription('');
    setImageUrl(undefined);
    setContactName('');
    setContactPhone('');
    setContactEmail('');
    setFormError('');
    setIsModalOpen(false);
  };

  const copyContact = (item: LostFoundItem) => {
    const text = `${item.contactName} | Phone: ${item.contactPhone} | Email: ${item.contactEmail}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(item.id);
    setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 2000);
  };

  const counts = useMemo(() => {
    const active = items.filter((i) => i.status === 'open');
    return {
      all: active.length,
      lost: active.filter((i) => i.kind === 'lost').length,
      found: active.filter((i) => i.kind === 'found').length,
    };
  }, [items]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Campus Lost & Found Board
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Upload lost or recovered items with photos, automatic keyword matching, and direct phone or campus email contact.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Upload Lost / Found Item</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { key: 'all', label: `All Active (${counts.all})` },
                { key: 'lost', label: `Lost Reports (${counts.lost})` },
                { key: 'found', label: `Found Items (${counts.found})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setKindFilter(tab.key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  kindFilter === tab.key
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showClaimed}
              onChange={(e) => setShowClaimed(e.target.checked)}
              className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span>Include Claimed / Returned</span>
          </label>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search item, location, or student..."
            className="w-full sm:w-72 pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            aria-label="Search lost and found items"
          />
        </div>
      </div>

      {/* Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-900">
            No lost or found items match your current view.
          </p>
          <p className="text-xs text-slate-500">
            Upload a new lost report or found item so the campus community can connect.
          </p>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap"
          >
            Upload First Item
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const hasImage = Boolean(item.imageUrl) && !failedImages[item.id];
            const matchedItem = potentialMatches.get(item.id);
            return (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] w-full bg-slate-100 relative overflow-hidden border-b border-slate-200">
                  {hasImage ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500 p-6 text-center">
                      <Package className="w-8 h-8 mb-2 text-slate-400" />
                      <span className="text-xs font-medium text-slate-600">
                        {item.category}
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span
                        className={`font-semibold ${
                          item.kind === 'lost' ? 'text-red-700' : 'text-emerald-700'
                        }`}
                      >
                        {item.kind === 'lost' ? 'Lost Report' : 'Found Item'}
                      </span>
                      <span className="text-slate-500 font-mono tabular-nums">
                        {item.date} · {item.id}
                      </span>
                    </div>

                    <h2 className="text-base font-semibold text-slate-900 leading-snug">
                      {item.title}
                    </h2>

                    <div className="flex items-center gap-1.5 text-xs text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span>{item.location}</span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {item.description}
                    </p>

                    {matchedItem && (
                      <div className="bg-blue-50 border border-blue-200 rounded-md px-3 py-2 text-xs text-blue-900 flex items-start gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-blue-700 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold">Possible Match ({matchedItem.id}): </span>
                          <button
                            type="button"
                            onClick={() => {
                              setKindFilter('all');
                              setSearchQuery(matchedItem.id);
                            }}
                            className="underline hover:text-blue-700 text-left"
                          >
                            {matchedItem.title}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Direct Contact Block */}
                  <div className="pt-4 border-t border-slate-200 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <span className="text-slate-500">
                          {item.kind === 'lost' ? 'Owner' : 'Finder'}:{' '}
                        </span>
                        <span className="font-semibold text-slate-900">{item.contactName}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyContact(item)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 whitespace-nowrap"
                        title="Copy phone and email"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-700">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="text-xs text-slate-600 space-y-1 font-mono tabular-nums">
                      <div>{item.contactPhone}</div>
                      <div className="truncate font-sans">{item.contactEmail}</div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={`tel:${item.contactPhone.replace(/\s+/g, '')}`}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call Now</span>
                      </a>
                      <a
                        href={`mailto:${item.contactEmail}?subject=${encodeURIComponent(
                          `[Campus Care Lost & Found] Regarding: ${item.title}`
                        )}`}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Send Email</span>
                      </a>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleStatus(item.id)}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                          item.status === 'claimed'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {item.status === 'claimed'
                            ? 'Marked Claimed (Reopen)'
                            : 'Mark Claimed / Returned'}
                        </span>
                      </button>

                      {confirmDeleteId === item.id ? (
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteItem(item.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-md whitespace-nowrap"
                        >
                          Confirm
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="p-1.5 text-slate-400 hover:text-red-700 border border-slate-200 rounded-md transition-colors"
                          aria-label={`Delete listing ${item.title}`}
                          title="Delete listing"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Upload Lost/Found Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lost-found-modal-title"
        >
          <div className="w-full max-w-xl bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div>
                <h2 id="lost-found-modal-title" className="text-lg font-semibold text-slate-900">
                  Upload Lost or Found Item
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Attach a photo and direct phone/email so the owner or finder can reach you immediately.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-md"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
              {formError && (
                <div className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setKind('lost')}
                  className={`py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    kind === 'lost'
                      ? 'bg-white text-red-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  I Lost an Item
                </button>
                <button
                  type="button"
                  onClick={() => setKind('found')}
                  className={`py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    kind === 'found'
                      ? 'bg-white text-emerald-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  I Found an Item
                </button>
              </div>

              <div>
                <label htmlFor="lf-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Item Name
                </label>
                <input
                  id="lf-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Blue Backpack with Scientific Calculator"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:border-blue-600 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="lf-category" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Category
                  </label>
                  <select
                    id="lf-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    {ITEM_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="lf-date" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Date {kind === 'lost' ? 'Lost' : 'Found'}
                  </label>
                  <input
                    id="lf-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:border-blue-600 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="lf-location" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Campus Location Last Seen / Found
                </label>
                <input
                  id="lf-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Central Library 2nd Floor or Hostel C Mess"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:border-blue-600 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label htmlFor="lf-desc" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Identifying Details
                </label>
                <textarea
                  id="lf-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Color, brand, stickers, or where you have kept the item safely..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:border-blue-600 focus:outline-none"
                  required
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Upload Item Photo (optional)
                </span>
                <div className="flex items-center gap-4">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer transition-colors whitespace-nowrap">
                    <Upload className="w-4 h-4" />
                    <span>{imageUrl ? 'Replace Photo' : 'Choose Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="sr-only"
                    />
                  </label>
                  {imageUrl && (
                    <div className="flex items-center gap-2">
                      <img
                        src={imageUrl}
                        alt="Uploaded item preview"
                        className="w-12 h-12 object-cover rounded border border-slate-200"
                      />
                      <button
                        type="button"
                        onClick={() => setImageUrl(undefined)}
                        className="text-xs text-red-600 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 space-y-3">
                <div className="text-xs font-semibold text-slate-900">
                  Direct Contact Details (Shared on Card)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="lf-name" className="block text-xs font-medium text-slate-700 mb-1">
                      Your Name
                    </label>
                    <input
                      id="lf-name"
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:border-blue-600 focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="lf-phone" className="block text-xs font-medium text-slate-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      id="lf-phone"
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:border-blue-600 focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="lf-email" className="block text-xs font-medium text-slate-700 mb-1">
                      Email Address
                    </label>
                    <input
                      id="lf-email"
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="you@campus.edu"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:border-blue-600 focus:outline-none"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap"
                >
                  Publish to Board
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
