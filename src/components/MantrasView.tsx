import { useState, type FormEvent } from 'react';
import { Archive, ArchiveRestore, Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { MAX_DESC_LEN, MAX_NAME_LEN } from '../constants';
import type { Translations } from '../i18n';
import type { Mantra } from '../types';
import { ConfirmModal } from './ConfirmModal';

interface MantrasViewProps {
  t: Translations;
  mantras: Mantra[];
  activeMantraId: string;
  onSelectMantra: (id: string) => void;
  onAddMantra: (name: string, nativeName: string, description: string) => void;
  onUpdateMantra: (id: string, name: string, nativeName: string, description: string) => void;
  onToggleArchive: (id: string) => void;
  onDeleteMantra: (id: string) => void;
}

export function MantrasView({
  t,
  mantras,
  activeMantraId,
  onSelectMantra,
  onAddMantra,
  onUpdateMantra,
  onToggleArchive,
  onDeleteMantra,
}: MantrasViewProps) {
  const [name, setName] = useState('');
  const [nativeName, setNativeName] = useState('');
  const [description, setDescription] = useState('');
  const [showArchived, setShowArchived] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editNative, setEditNative] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<Mantra | null>(null);

  const activeList = mantras.filter((m) => !m.isArchived);
  const archivedList = mantras.filter((m) => m.isArchived);

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onAddMantra(trimmed.slice(0, MAX_NAME_LEN), nativeName.trim().slice(0, MAX_NAME_LEN), description.trim().slice(0, MAX_DESC_LEN));
    setName('');
    setNativeName('');
    setDescription('');
  };

  const startEdit = (m: Mantra) => {
    setEditingId(m.id);
    setEditName(m.name);
    setEditNative(m.nativeName);
    setEditDesc(m.description);
  };

  const saveEdit = (id: string) => {
    const trimmed = editName.trim();
    if (!trimmed) return;
    onUpdateMantra(id, trimmed.slice(0, MAX_NAME_LEN), editNative.trim().slice(0, MAX_NAME_LEN), editDesc.trim().slice(0, MAX_DESC_LEN));
    setEditingId(null);
  };

  const renderRow = (m: Mantra) => {
    const isActive = m.id === activeMantraId;
    const isEditing = editingId === m.id;

    return (
      <div
        key={m.id}
        className="py-5 border-b border-hairline last:border-b-0 flex flex-col gap-3"
      >
        {isEditing ? (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                maxLength={MAX_NAME_LEN}
                placeholder={t.mantras.namePlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-hairline surface-subtle text-sm text-primary focus:outline-2"
              />
              <input
                type="text"
                value={editNative}
                onChange={(e) => setEditNative(e.target.value)}
                maxLength={MAX_NAME_LEN}
                placeholder={t.mantras.nativePlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-hairline surface-subtle text-sm text-primary focus:outline-2"
              />
            </div>
            <input
              type="text"
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              maxLength={MAX_DESC_LEN}
              placeholder={t.mantras.descPlaceholder}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-hairline surface-subtle text-sm text-primary focus:outline-2"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => saveEdit(m.id)}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-saffron text-white dark:text-[#160f2d] text-xs font-semibold cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{t.mantras.saveBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-hairline text-xs font-medium text-secondary cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>{t.home.cancel}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <h3 className="font-display text-2xl font-semibold text-primary leading-tight">
                  {m.name}
                </h3>
                {m.nativeName && (
                  <span className="font-display text-xl text-gold">{m.nativeName}</span>
                )}
                {isActive && !m.isArchived && (
                  <span className="text-xs font-medium text-saffron">· {t.mantras.selected}</span>
                )}
              </div>
              {m.description && (
                <p className="mt-1 text-sm text-secondary leading-relaxed">{m.description}</p>
              )}
              <p className="mt-1.5 text-xs text-muted tabular-nums">
                {m.totalCount.toLocaleString()} {t.mantras.totalRepeats} · {m.completedMalas}{' '}
                {t.mantras.malasLabel}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              {!m.isArchived && (
                <button
                  type="button"
                  onClick={() => onSelectMantra(m.id)}
                  className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-saffron text-white dark:text-[#160f2d]'
                      : 'border border-hairline text-primary hover:bg-saffron-soft'
                  }`}
                >
                  {isActive ? t.mantras.selected : t.mantras.select}
                </button>
              )}
              <button
                type="button"
                onClick={() => startEdit(m)}
                aria-label={t.mantras.edit}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-hairline text-secondary hover:text-primary transition-colors cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onToggleArchive(m.id)}
                aria-label={m.isArchived ? t.mantras.restore : t.mantras.archive}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-hairline text-secondary hover:text-primary transition-colors cursor-pointer"
              >
                {m.isArchived ? (
                  <ArchiveRestore className="w-4 h-4" />
                ) : (
                  <Archive className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(m)}
                aria-label={t.mantras.delete}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-hairline text-secondary hover:text-red-500 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8">
      <header className="space-y-1.5">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-primary text-balance">
          {t.mantras.title}
        </h1>
        <p className="text-sm text-secondary max-w-2xl">{t.mantras.subtitle}</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Add Mantra Form */}
        <form
          onSubmit={handleAdd}
          className="lg:col-span-5 surface-glass rounded-3xl p-6 space-y-4"
        >
          <h2 className="font-display text-2xl font-semibold text-primary">
            {t.mantras.addTitle}
          </h2>
          <div className="space-y-1.5">
            <label htmlFor="mantra-name" className="block text-xs font-medium text-secondary">
              {t.mantras.nameLabel}
            </label>
            <input
              id="mantra-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={MAX_NAME_LEN}
              placeholder={t.mantras.namePlaceholder}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-hairline surface-subtle text-sm text-primary focus:outline-2"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="mantra-native" className="block text-xs font-medium text-secondary">
              {t.mantras.nativeLabel}
            </label>
            <input
              id="mantra-native"
              type="text"
              value={nativeName}
              onChange={(e) => setNativeName(e.target.value)}
              maxLength={MAX_NAME_LEN}
              placeholder={t.mantras.nativePlaceholder}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-hairline surface-subtle text-sm text-primary focus:outline-2"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="mantra-desc" className="block text-xs font-medium text-secondary">
              {t.mantras.descLabel}
            </label>
            <textarea
              id="mantra-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={MAX_DESC_LEN}
              placeholder={t.mantras.descPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl border border-hairline surface-subtle text-sm text-primary focus:outline-2 resize-none"
            />
          </div>
          <button
            type="submit"
            disabled={!name.trim()}
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-saffron text-white dark:text-[#160f2d] text-sm font-semibold hover:opacity-90 disabled:opacity-45 transition-opacity cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.mantras.addBtn}</span>
          </button>
        </form>

        {/* Mantras List */}
        <section className="lg:col-span-7 surface-glass rounded-3xl p-6 space-y-2">
          {activeList.length === 0 ? (
            <p className="py-8 text-center text-sm text-secondary">{t.mantras.emptyActive}</p>
          ) : (
            <div>{activeList.map(renderRow)}</div>
          )}

          {archivedList.length > 0 && (
            <div className="pt-4 border-t border-hairline">
              <button
                type="button"
                onClick={() => setShowArchived((v) => !v)}
                className="min-h-[40px] text-xs font-medium text-secondary hover:text-primary transition-colors cursor-pointer"
              >
                {showArchived ? t.mantras.hideArchived : t.mantras.showArchived} (
                {archivedList.length})
              </button>
              {showArchived && <div className="mt-2">{archivedList.map(renderRow)}</div>}
            </div>
          )}
        </section>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={t.mantras.deleteConfirmTitle}
        body={t.mantras.deleteConfirmBody}
        confirmLabel={t.mantras.delete}
        cancelLabel={t.home.cancel}
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) onDeleteMantra(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
