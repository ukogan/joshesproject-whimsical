import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  useProject,
  useCreateProject,
  useUpdateProject,
  useDepartments,
  useUsers,
} from '../hooks/useProjects';
import type { ProjectStatus, CreateProjectInput } from '../types';

const STATUS_OPTIONS: { value: ProjectStatus; label: string; emoji: string }[] = [
  { value: 'planning', label: 'Planning', emoji: '🌱' },
  { value: 'in-progress', label: 'In Progress', emoji: '🚶' },
  { value: 'blocked', label: 'Blocked', emoji: '🧱' },
  { value: 'on-hold', label: 'On Hold', emoji: '⏸️' },
  { value: 'completed', label: 'Completed', emoji: '🏆' },
  { value: 'cancelled', label: 'Cancelled', emoji: '🌪️' },
];

const JOURNEY_STEPS = [
  { id: 'kansas', name: 'Kansas', emoji: '🏠', subtitle: 'Where every journey begins', character: '👧' },
  { id: 'tornado', name: 'The Tornado', emoji: '🌪️', subtitle: 'Into the unknown', character: '🐕' },
  { id: 'munchkinland', name: 'Munchkinland', emoji: '🍭', subtitle: 'Meet your companions', character: '🧙‍♀️' },
  { id: 'yellowbrick', name: 'Yellow Brick Road', emoji: '🛤️', subtitle: 'Chart the path', character: '🦁' },
  { id: 'emerald', name: 'Emerald City', emoji: '🏰', subtitle: 'The destination awaits', character: '🧙' },
];

export default function ProjectFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { data: existingProject, isLoading: isLoadingProject } = useProject(
    isEdit ? Number(id) : undefined
  );
  const { data: departments } = useDepartments();
  const { data: users } = useUsers();
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();

  const [currentStep, setCurrentStep] = useState(0);
  const [name, setName] = useState('');
  const [departmentId, setDepartmentId] = useState<number | ''>('');
  const [status, setStatus] = useState<ProjectStatus>('planning');
  const [progressSummary, setProgressSummary] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [slackChannel, setSlackChannel] = useState('');
  const [staleThresholdDays, setStaleThresholdDays] = useState(30);
  const [selectedContacts, setSelectedContacts] = useState<{ userId: number; isPrimary: boolean }[]>([]);

  useEffect(() => {
    if (existingProject) {
      setName(existingProject.name);
      setDepartmentId(existingProject.department_id || '');
      setStatus(existingProject.status);
      setProgressSummary(existingProject.progress_summary || '');
      setWebsiteUrl(existingProject.website_url || '');
      setSlackChannel(existingProject.slack_channel || '');
      setStaleThresholdDays(existingProject.stale_threshold_days);
      setSelectedContacts(
        existingProject.contacts?.map((c) => ({ userId: c.id, isPrimary: c.isPrimary })) || []
      );
    }
  }, [existingProject]);

  const handleSubmit = async () => {
    const input: CreateProjectInput = {
      name,
      department_id: departmentId || null,
      status,
      progress_summary: progressSummary || null,
      website_url: websiteUrl || null,
      slack_channel: slackChannel || null,
      stale_threshold_days: staleThresholdDays,
      contacts: selectedContacts,
    };

    try {
      if (isEdit) {
        await updateProject.mutateAsync({ id: Number(id), input });
        navigate(`/projects/${id}`);
      } else {
        const project = await createProject.mutateAsync(input);
        navigate(`/projects/${project.id}`);
      }
    } catch {
      alert('The Wizard encountered an error! Please try again.');
    }
  };

  const toggleContact = (userId: number) => {
    setSelectedContacts((prev) => {
      const existing = prev.find((c) => c.userId === userId);
      if (existing) {
        return prev.filter((c) => c.userId !== userId);
      }
      return [...prev, { userId, isPrimary: false }];
    });
  };

  const togglePrimary = (userId: number) => {
    setSelectedContacts((prev) =>
      prev.map((c) => (c.userId === userId ? { ...c, isPrimary: !c.isPrimary } : c))
    );
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0: return name.trim().length > 0;
      default: return true;
    }
  };

  const nextStep = () => {
    if (currentStep < JOURNEY_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  if (isEdit && isLoadingProject) {
    return (
      <div className="text-center py-20 text-emerald-300">
        <span className="text-4xl animate-spin inline-block">🌪️</span>
        <p className="mt-4 italic">The tornado is gathering...</p>
      </div>
    );
  }

  const isSaving = createProject.isPending || updateProject.isPending;
  const step = JOURNEY_STEPS[currentStep];

  return (
    <div className="max-w-3xl mx-auto py-8">
      {/* Back link */}
      <Link
        to={isEdit ? `/projects/${id}` : '/projects'}
        className="inline-flex items-center gap-2 text-emerald-300/70 hover:text-emerald-200 text-sm mb-6"
      >
        🏠 Back to the Pond
      </Link>

      {/* Journey Title */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-serif text-amber-100 mb-2">
          {isEdit ? '✨ Tend Your Lily Pad ✨' : '✨ Plant a New Lily Pad ✨'}
        </h1>
        <p className="text-amber-200/60 italic">
          "Follow the Yellow Brick Road..."
        </p>
      </div>

      {/* Yellow Brick Road Progress */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          {JOURNEY_STEPS.map((s, i) => (
            <div
              key={s.id}
              className={`flex flex-col items-center transition-all duration-500 ${
                i <= currentStep ? 'opacity-100 scale-100' : 'opacity-40 scale-90'
              }`}
            >
              <div className={`text-2xl mb-1 ${i === currentStep ? 'animate-bounce' : ''}`}>
                {s.emoji}
              </div>
              <div className="text-xs text-amber-200/70 hidden md:block">{s.name}</div>
            </div>
          ))}
        </div>
        <div className="yellow-brick-road relative">
          <div
            className="absolute top-0 left-0 h-full bg-emerald-500/30 rounded-full transition-all duration-700"
            style={{ width: `${(currentStep / (JOURNEY_STEPS.length - 1)) * 100}%` }}
          />
          {/* Dorothy walking */}
          <div
            className="absolute top-1/2 -translate-y-1/2 text-xl transition-all duration-700"
            style={{ left: `${(currentStep / (JOURNEY_STEPS.length - 1)) * 100}%`, transform: 'translate(-50%, -50%)' }}
          >
            👧
          </div>
        </div>
      </div>

      {/* Step Content */}
      <div className={`journey-step ${step.id} rounded-2xl p-8 shadow-2xl min-h-[400px] transition-all duration-500`}>
        {/* Step Header */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">{step.character}</div>
          <h2 className="text-2xl font-serif text-gray-800 mb-1">{step.name}</h2>
          <p className="text-gray-600 italic">{step.subtitle}</p>
        </div>

        {/* Step 0: Kansas - Project Name */}
        {currentStep === 0 && (
          <div className="space-y-6">
            <div className="text-center text-gray-700 mb-6">
              <p>"Toto, I've a feeling we're not in Kansas anymore..."</p>
              <p className="text-sm mt-2">Every great journey needs a name. What shall we call this adventure?</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                🌾 Project Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-white/80 border-2 border-amber-600/30 rounded-xl text-gray-800 text-lg focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-300"
                placeholder="Name your adventure..."
                autoFocus
              />
            </div>
          </div>
        )}

        {/* Step 1: Tornado - Department & Status */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="text-center text-gray-700 mb-6">
              <p>"The tornado swept Dorothy into a new world..."</p>
              <p className="text-sm mt-2">Where does this project belong, and what stage is it in?</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                🏛️ Garden (Department)
              </label>
              <select
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value ? Number(e.target.value) : '')}
                className="w-full px-4 py-3 bg-white/80 border-2 border-gray-400/50 rounded-xl text-gray-800 focus:outline-none focus:border-gray-500"
              >
                <option value="">Choose a garden...</option>
                {departments?.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                🎭 Current Act (Status)
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStatus(opt.value)}
                    className={`px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                      status === opt.value
                        ? 'bg-gray-800 text-white shadow-lg scale-105'
                        : 'bg-white/60 text-gray-700 hover:bg-white/80'
                    }`}
                  >
                    {opt.emoji} {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Munchkinland - Contacts */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="text-center text-gray-700 mb-6">
              <p>"Follow the Yellow Brick Road and find your companions!"</p>
              <p className="text-sm mt-2">Who will join Dorothy on this journey?</p>
            </div>
            <div className="bg-white/60 rounded-xl p-4 max-h-64 overflow-y-auto">
              {users?.map((user) => {
                const isSelected = selectedContacts.some((c) => c.userId === user.id);
                const isPrimary = selectedContacts.find((c) => c.userId === user.id)?.isPrimary;
                const companions = ['🦁', '🤖', '🧠', '🐕'];
                const companion = companions[user.id % companions.length];
                return (
                  <div
                    key={user.id}
                    className={`flex items-center gap-3 p-3 rounded-lg mb-2 transition-all ${
                      isSelected ? 'bg-green-100 border-2 border-green-400' : 'bg-white/50 hover:bg-white/80'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleContact(user.id)}
                      className="text-2xl"
                    >
                      {isSelected ? companion : '👤'}
                    </button>
                    <span className={`flex-1 ${isSelected ? 'text-green-800 font-medium' : 'text-gray-600'}`}>
                      {user.displayName}
                    </span>
                    {isSelected && (
                      <button
                        type="button"
                        onClick={() => togglePrimary(user.id)}
                        className={`text-xs px-3 py-1 rounded-full transition-all ${
                          isPrimary
                            ? 'bg-amber-400 text-amber-900 font-bold'
                            : 'bg-gray-200 text-gray-600 hover:bg-amber-200'
                        }`}
                      >
                        {isPrimary ? '⭐ Leader' : 'Make Leader'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 3: Yellow Brick Road - Links & Summary */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="text-center text-gray-800 mb-6">
              <p>"The road is long but the destination is clear..."</p>
              <p className="text-sm mt-2">Chart the paths and describe the journey so far</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-2">
                📜 The Story So Far
              </label>
              <textarea
                value={progressSummary}
                onChange={(e) => setProgressSummary(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 bg-white/80 border-2 border-amber-500/30 rounded-xl text-gray-800 focus:outline-none focus:border-amber-500 resize-none"
                placeholder="Tell the tale of this project's journey..."
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-800 mb-2">
                  🌐 Portal (Website)
                </label>
                <input
                  type="url"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  className="w-full px-4 py-3 bg-white/80 border-2 border-amber-500/30 rounded-xl text-gray-800 focus:outline-none focus:border-amber-500"
                  placeholder="https://..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-800 mb-2">
                  💬 Town Square (Slack)
                </label>
                <input
                  type="url"
                  value={slackChannel}
                  onChange={(e) => setSlackChannel(e.target.value)}
                  className="w-full px-4 py-3 bg-white/80 border-2 border-amber-500/30 rounded-xl text-gray-800 focus:outline-none focus:border-amber-500"
                  placeholder="https://slack.com/..."
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-2">
                🕐 Wilting Time (days before stale)
              </label>
              <input
                type="number"
                min={1}
                max={365}
                value={staleThresholdDays}
                onChange={(e) => setStaleThresholdDays(Number(e.target.value))}
                className="w-24 px-4 py-3 bg-white/80 border-2 border-amber-500/30 rounded-xl text-gray-800 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        )}

        {/* Step 4: Emerald City - Review & Submit */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="text-center text-white mb-6">
              <p className="text-lg">"You've always had the power, my dear..."</p>
              <p className="text-sm mt-2 text-emerald-100">Review your journey and plant the lily pad!</p>
            </div>
            <div className="bg-white/20 rounded-xl p-6 text-white space-y-4">
              <div className="flex justify-between border-b border-white/20 pb-2">
                <span className="text-emerald-200">Project Name:</span>
                <span className="font-semibold">{name}</span>
              </div>
              <div className="flex justify-between border-b border-white/20 pb-2">
                <span className="text-emerald-200">Garden:</span>
                <span>{departments?.find(d => d.id === departmentId)?.name || 'Not selected'}</span>
              </div>
              <div className="flex justify-between border-b border-white/20 pb-2">
                <span className="text-emerald-200">Status:</span>
                <span>{STATUS_OPTIONS.find(s => s.value === status)?.emoji} {STATUS_OPTIONS.find(s => s.value === status)?.label}</span>
              </div>
              <div className="flex justify-between border-b border-white/20 pb-2">
                <span className="text-emerald-200">Companions:</span>
                <span>{selectedContacts.length} travelers</span>
              </div>
              {progressSummary && (
                <div className="pt-2">
                  <span className="text-emerald-200 block mb-1">The Story:</span>
                  <span className="text-sm italic">"{progressSummary.substring(0, 100)}..."</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between items-center mt-8 pt-6 border-t border-black/10">
          {currentStep > 0 ? (
            <button
              type="button"
              onClick={prevStep}
              className="px-6 py-2 text-gray-700 hover:text-gray-900 font-medium flex items-center gap-2"
            >
              ← Back to {JOURNEY_STEPS[currentStep - 1].name}
            </button>
          ) : (
            <div />
          )}

          {currentStep < JOURNEY_STEPS.length - 1 ? (
            <button
              type="button"
              onClick={nextStep}
              disabled={!canProceed()}
              className={`ruby-slippers px-8 py-3 ${!canProceed() ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              Continue →
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSaving || !canProceed()}
              className="emerald-button px-8 py-3 text-lg disabled:opacity-50"
            >
              {isSaving ? '🌪️ Creating...' : isEdit ? '✨ Save Changes' : '🪷 Plant the Lily Pad!'}
            </button>
          )}
        </div>
      </div>

      {/* Fun footer */}
      <div className="text-center mt-8 text-emerald-300/50 text-sm italic">
        "There's no place like home... but this pond is pretty nice too!" 🐸
      </div>
    </div>
  );
}
