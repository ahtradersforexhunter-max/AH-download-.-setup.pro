import {useEffect, useState} from 'react';
import {
  KeyRound,
  Lock,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  ALLOWED_CONTACT_ICONS,
  isSafeUrl,
  type ContactIconName,
  type SiteConfig,
  type SupportContact,
} from '../types/siteConfig';

interface AdminConfigModalProps {
  open: boolean;
  onClose: () => void;
  config: SiteConfig;
  onConfigSaved: (next: SiteConfig) => void;
}

type AuthMode = 'loading' | 'env' | 'claimed' | 'setup_required';

function createEmptyContact(): SupportContact {
  return {
    id: `contact-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title: 'New Contact',
    detail: '',
    description: '',
    actionLabel: 'Open Link',
    href: 'https://',
    iconName: 'MessageCircle',
  };
}

export function AdminConfigModal({
  open,
  onClose,
  config,
  onConfigSaved,
}: AdminConfigModalProps) {
  const [authMode, setAuthMode] = useState<AuthMode>('loading');
  const [token, setToken] = useState<string | null>(null);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [busy, setBusy] = useState(false);

  const [draft, setDraft] = useState<SiteConfig>(config);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');

  // Keep draft synced when opening
  useEffect(() => {
    if (!open) return;
    setDraft({
      desktopAppUrl: config.desktopAppUrl,
      mobileAppUrl: config.mobileAppUrl,
      contacts: config.contacts.map((c) => ({...c})),
    });
    setAuthError('');
    setSaveError('');
    setSaveMessage('');
  }, [open, config]);

  // Check server auth mode when modal opens
  useEffect(() => {
    if (!open) return;
    let active = true;
    const checkStatus = async () => {
      setAuthMode('loading');
      try {
        const headers: Record<string, string> = {};
        if (token) headers.Authorization = `Bearer ${token}`;
        const res = await fetch('/api/admin/status', {headers});
        if (!res.ok) throw new Error('Status failed');
        const data = (await res.json()) as {
          mode: 'env' | 'claimed' | 'setup_required';
          authenticated: boolean;
        };
        if (!active) return;
        setAuthMode(data.mode);
        if (!data.authenticated && token) {
          setToken(null);
        }
      } catch {
        if (active) {
          setAuthMode('env');
          setAuthError('Unable to reach server status. Please try again.');
        }
      }
    };
    void checkStatus();
    return () => {
      active = false;
    };
  }, [open, token]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passcode.length < 4) {
      setAuthError('Passcode must be at least 4 characters.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('Passcodes do not match.');
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({passcode}),
      });
      const data = (await res.json()) as {token?: string; error?: string};
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Setup failed.');
        return;
      }
      setToken(data.token);
      setAuthMode('claimed');
      setPasscode('');
      setConfirmPasscode('');
    } catch {
      setAuthError('Network error during setup.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!passcode) {
      setAuthError('Please enter your admin passcode.');
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({passcode}),
      });
      const data = (await res.json()) as {token?: string; error?: string};
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Incorrect passcode.');
        return;
      }
      setToken(data.token);
      setPasscode('');
    } catch {
      setAuthError('Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: {Authorization: `Bearer ${token}`},
        });
      } catch {
        // ignore logout network errors
      }
    }
    setToken(null);
    setPasscode('');
    setConfirmPasscode('');
    onClose();
  };

  const updateContact = (
    id: string,
    field: keyof SupportContact,
    value: string,
  ) => {
    setDraft((prev) => ({
      ...prev,
      contacts: prev.contacts.map((c) =>
        c.id === id ? {...c, [field]: value} : c,
      ),
    }));
  };

  const removeContact = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      contacts: prev.contacts.filter((c) => c.id !== id),
    }));
  };

  const addContact = () => {
    setDraft((prev) => ({
      ...prev,
      contacts: [...prev.contacts, createEmptyContact()],
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSaveError('');
    setSaveMessage('');

    if (!isSafeUrl(draft.desktopAppUrl)) {
      setSaveError('Desktop App URL must start with https:// or http://');
      return;
    }
    if (!isSafeUrl(draft.mobileAppUrl)) {
      setSaveError('Mobile App URL must start with https:// or http://');
      return;
    }
    for (const c of draft.contacts) {
      if (!c.title.trim() || !c.detail.trim() || !c.actionLabel.trim()) {
        setSaveError('Every contact needs a title, display value, and button label.');
        return;
      }
      if (!isSafeUrl(c.href)) {
        setSaveError(`Invalid URL for "${c.title}". Use https://, http://, or mailto:`);
        return;
      }
    }

    setBusy(true);
    try {
      const res = await fetch('/api/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(draft),
      });
      const data = (await res.json()) as SiteConfig & {error?: string};
      if (res.status === 401) {
        setToken(null);
        setAuthError('Session expired. Please unlock again.');
        return;
      }
      if (!res.ok) {
        setSaveError(data.error || 'Could not save changes.');
        return;
      }
      onConfigSaved(data);
      setSaveMessage('Saved live.');
    } catch {
      setSaveError('Network error while saving.');
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    if (!token) return;
    setSaveError('');
    setSaveMessage('');
    setBusy(true);
    try {
      const res = await fetch('/api/config/reset', {
        method: 'POST',
        headers: {Authorization: `Bearer ${token}`},
      });
      const data = (await res.json()) as SiteConfig & {error?: string};
      if (res.status === 401) {
        setToken(null);
        setAuthError('Session expired. Please unlock again.');
        return;
      }
      if (!res.ok) {
        setSaveError(data.error || 'Reset failed.');
        return;
      }
      onConfigSaved(data);
      setDraft(data);
      setSaveMessage('Defaults restored.');
    } catch {
      setSaveError('Network error while resetting.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Portal Settings"
      className="fixed inset-0 z-[150] flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#D4AF37]/45 bg-[#080808] shadow-[0_32px_90px_rgba(0,0,0,0.95)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 border-b border-[#D4AF37]/25 bg-[#080808]/95 backdrop-blur-sm">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#F2C94C]" />
            <h2 className="font-display font-bold text-base text-[#FFFFFF]">
              {token ? 'Portal Link & Contact Manager' : 'Restricted Access'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {token && (
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#2C2617] bg-[#11100C] hover:border-[#D4AF37]/60 px-3 py-1.5 text-xs font-medium text-[#D4AF37] transition-colors"
              >
                <Lock className="h-3.5 w-3.5" />
                Lock
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="h-8 w-8 rounded-lg border border-[#2A261B] text-[#A6A6A6] hover:text-[#F2C94C] hover:border-[#D4AF37]/50 flex items-center justify-center transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Loading */}
        {authMode === 'loading' && (
          <div className="px-6 py-12 text-center text-sm text-[#A6A6A6]">
            Checking access status...
          </div>
        )}

        {/* First-run setup form when ADMIN_PASSCODE is unset and not yet claimed */}
        {authMode === 'setup_required' && !token && (
          <form onSubmit={(e) => void handleSetup(e)} className="p-6 sm:p-8 space-y-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#F2C94C]">
                <KeyRound className="h-3.5 w-3.5" />
                First-Run Admin Setup
              </div>
              <p className="text-sm text-[#B8B8B8] leading-relaxed">
                Set your admin passcode to lock this panel. It will be salted and hashed
                on the server immediately. (Setting <code className="font-mono text-[#F2C94C]">ADMIN_PASSCODE</code> in
                Settings → Secrets always takes precedence.)
              </p>
            </div>

            <div className="space-y-3">
              <label className="block">
                <span className="block text-xs font-medium text-[#C2C2C2] mb-1.5">
                  Choose Passcode
                </span>
                <input
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  autoFocus
                  autoComplete="new-password"
                  placeholder="Enter your admin passcode"
                  className="w-full rounded-lg border border-[#2E291B] bg-[#0F0F0F] px-3.5 py-2.5 text-sm text-[#FFFFFF] placeholder:text-[#666666] focus:border-[#D4AF37] focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-[#C2C2C2] mb-1.5">
                  Confirm Passcode
                </span>
                <input
                  type="password"
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Confirm your admin passcode"
                  className="w-full rounded-lg border border-[#2E291B] bg-[#0F0F0F] px-3.5 py-2.5 text-sm text-[#FFFFFF] placeholder:text-[#666666] focus:border-[#D4AF37] focus:outline-none"
                />
              </label>
            </div>

            {authError && (
              <p className="text-xs text-[#EA3943]" role="alert">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="ah-btn-gold w-full rounded-lg text-[#050505] font-display font-bold text-sm px-5 py-3 disabled:opacity-60"
            >
              {busy ? 'Saving...' : 'Save Passcode & Unlock'}
            </button>
          </form>
        )}

        {/* Passcode login form */}
        {authMode !== 'loading' && authMode !== 'setup_required' && !token && (
          <form onSubmit={(e) => void handleLogin(e)} className="p-6 sm:p-8 space-y-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#F2C94C]">
                <Lock className="h-3.5 w-3.5" />
                Passcode Required
              </div>
              <p className="text-sm text-[#B8B8B8]">
                Enter the admin passcode to edit application links and support contacts.
              </p>
            </div>

            <label className="block">
              <span className="block text-xs font-medium text-[#C2C2C2] mb-1.5">
                Admin Passcode
              </span>
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                autoFocus
                autoComplete="current-password"
                placeholder="Enter passcode"
                className="w-full rounded-lg border border-[#2E291B] bg-[#0F0F0F] px-3.5 py-2.5 text-sm text-[#FFFFFF] placeholder:text-[#666666] focus:border-[#D4AF37] focus:outline-none"
              />
            </label>

            {authError && (
              <p className="text-xs text-[#EA3943]" role="alert">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="ah-btn-gold w-full rounded-lg text-[#050505] font-display font-bold text-sm px-5 py-3 disabled:opacity-60"
            >
              {busy ? 'Verifying...' : 'Unlock Panel'}
            </button>
          </form>
        )}

        {/* Authenticated Editor */}
        {token && (
          <form onSubmit={(e) => void handleSave(e)} className="p-6 space-y-8">
            {/* Application URLs */}
            <section className="space-y-4">
              <h3 className="font-display font-semibold text-sm uppercase tracking-[0.14em] text-[#F2C94C]">
                Application Launch URLs
              </h3>
              <div className="grid grid-cols-1 gap-4">
                <label className="block">
                  <span className="block text-xs font-medium text-[#C8C8C8] mb-1.5">
                    Open Desktop Application Link
                  </span>
                  <input
                    type="url"
                    required
                    value={draft.desktopAppUrl}
                    onChange={(e) =>
                      setDraft((prev) => ({...prev, desktopAppUrl: e.target.value}))
                    }
                    className="w-full rounded-lg border border-[#2E291B] bg-[#0E0E0E] px-3.5 py-2.5 font-mono text-xs text-[#FFFFFF] focus:border-[#D4AF37] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-[#C8C8C8] mb-1.5">
                    Open Mobile Application Link
                  </span>
                  <input
                    type="url"
                    required
                    value={draft.mobileAppUrl}
                    onChange={(e) =>
                      setDraft((prev) => ({...prev, mobileAppUrl: e.target.value}))
                    }
                    className="w-full rounded-lg border border-[#2E291B] bg-[#0E0E0E] px-3.5 py-2.5 font-mono text-xs text-[#FFFFFF] focus:border-[#D4AF37] focus:outline-none"
                  />
                </label>
              </div>
            </section>

            {/* Support Contacts */}
            <section className="space-y-4 pt-6 border-t border-[#221D12]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display font-semibold text-sm uppercase tracking-[0.14em] text-[#F2C94C]">
                  Help & Support Contacts ({draft.contacts.length})
                </h3>
                <button
                  type="button"
                  onClick={addContact}
                  disabled={draft.contacts.length >= 20}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/60 bg-[#141109] hover:bg-[#D4AF37] text-[#F2C94C] hover:text-[#050505] px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Contact
                </button>
              </div>

              <div className="space-y-4">
                {draft.contacts.map((contact, idx) => (
                  <div
                    key={contact.id}
                    className="rounded-xl border border-[#262115] bg-[#0C0C0C] p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-[#D4AF37]">
                        Contact #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeContact(contact.id)}
                        aria-label={`Remove ${contact.title}`}
                        className="inline-flex items-center gap-1 text-xs text-[#9E9E9E] hover:text-[#EA3943] transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="block">
                        <span className="block text-[11px] text-[#9A9A9A] mb-1">
                          Title
                        </span>
                        <input
                          type="text"
                          required
                          maxLength={80}
                          value={contact.title}
                          onChange={(e) =>
                            updateContact(contact.id, 'title', e.target.value)
                          }
                          className="w-full rounded-md border border-[#2A251A] bg-[#070707] px-3 py-2 text-xs text-[#FFFFFF] focus:border-[#D4AF37] focus:outline-none"
                        />
                      </label>

                      <label className="block">
                        <span className="block text-[11px] text-[#9A9A9A] mb-1">
                          Display Value (Phone / Email / Domain)
                        </span>
                        <input
                          type="text"
                          required
                          maxLength={120}
                          value={contact.detail}
                          onChange={(e) =>
                            updateContact(contact.id, 'detail', e.target.value)
                          }
                          className="w-full rounded-md border border-[#2A251A] bg-[#070707] px-3 py-2 font-mono text-xs text-[#FFFFFF] focus:border-[#D4AF37] focus:outline-none"
                        />
                      </label>

                      <label className="block sm:col-span-2">
                        <span className="block text-[11px] text-[#9A9A9A] mb-1">
                          Short Description
                        </span>
                        <input
                          type="text"
                          maxLength={200}
                          value={contact.description}
                          onChange={(e) =>
                            updateContact(contact.id, 'description', e.target.value)
                          }
                          className="w-full rounded-md border border-[#2A251A] bg-[#070707] px-3 py-2 text-xs text-[#FFFFFF] focus:border-[#D4AF37] focus:outline-none"
                        />
                      </label>

                      <label className="block">
                        <span className="block text-[11px] text-[#9A9A9A] mb-1">
                          Button Label
                        </span>
                        <input
                          type="text"
                          required
                          maxLength={40}
                          value={contact.actionLabel}
                          onChange={(e) =>
                            updateContact(contact.id, 'actionLabel', e.target.value)
                          }
                          className="w-full rounded-md border border-[#2A251A] bg-[#070707] px-3 py-2 text-xs text-[#FFFFFF] focus:border-[#D4AF37] focus:outline-none"
                        />
                      </label>

                      <label className="block">
                        <span className="block text-[11px] text-[#9A9A9A] mb-1">
                          Icon
                        </span>
                        <select
                          value={contact.iconName}
                          onChange={(e) =>
                            updateContact(
                              contact.id,
                              'iconName',
                              e.target.value as ContactIconName,
                            )
                          }
                          className="w-full rounded-md border border-[#2A251A] bg-[#070707] px-3 py-2 text-xs text-[#FFFFFF] focus:border-[#D4AF37] focus:outline-none"
                        >
                          {ALLOWED_CONTACT_ICONS.map((icon) => (
                            <option key={icon} value={icon}>
                              {icon}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block sm:col-span-2">
                        <span className="block text-[11px] text-[#9A9A9A] mb-1">
                          Destination URL (https://, http://, or mailto:)
                        </span>
                        <input
                          type="text"
                          required
                          maxLength={500}
                          value={contact.href}
                          onChange={(e) =>
                            updateContact(contact.id, 'href', e.target.value)
                          }
                          className="w-full rounded-md border border-[#2A251A] bg-[#070707] px-3 py-2 font-mono text-xs text-[#FFFFFF] focus:border-[#D4AF37] focus:outline-none"
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Feedback & Action Bar */}
            {(saveError || saveMessage) && (
              <div
                role={saveError ? 'alert' : 'status'}
                className={`text-xs font-medium ${
                  saveError ? 'text-[#EA3943]' : 'text-[#16C784]'
                }`}
              >
                {saveError || saveMessage}
              </div>
            )}

            <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 pt-4 pb-1 border-t border-[#221D12] bg-[#080808]">
              <button
                type="button"
                onClick={() => void handleReset()}
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E291B] bg-[#0F0F0F] hover:border-[#D4AF37]/50 px-4 py-2.5 text-xs font-medium text-[#BDBDBD] hover:text-[#F2C94C] transition-colors disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Defaults
              </button>

              <button
                type="submit"
                disabled={busy}
                className="ah-btn-gold inline-flex items-center gap-2 rounded-lg text-[#050505] font-display font-bold text-sm px-6 py-2.5 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {busy ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
