import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Download } from 'lucide-react';
import { useProjects, useDepartments, useUsers } from '../hooks/useProjects';
import { getExportCsvUrl } from '../services/api';
import type { ProjectFilters, ProjectStatus } from '../types';

const STATUS_OPTIONS: { value: ProjectStatus | ''; label: string }[] = [
  { value: '', label: 'All Statuses' },
  { value: 'planning', label: 'Planning' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'blocked', label: 'Blocked' },
  { value: 'on-hold', label: 'On Hold' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const STATUS_FLOWERS: Record<ProjectStatus, string> = {
  'planning': '🌸', // Cherry blossom - new beginnings
  'in-progress': '🌺', // Hibiscus - active/vibrant
  'blocked': '🥀', // Wilted rose - stuck
  'on-hold': '🌻', // Sunflower - waiting for sun
  'completed': '🪷', // Lotus - achieved enlightenment
  'cancelled': '🍂', // Fallen leaf
};

export default function ProjectListPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const { data: departments } = useDepartments();
  const { data: users } = useUsers();

  const filters: ProjectFilters = useMemo(() => ({
    department_id: searchParams.get('department_id') ? Number(searchParams.get('department_id')) : undefined,
    contact_id: searchParams.get('contact_id') ? Number(searchParams.get('contact_id')) : undefined,
    status: (searchParams.get('status') as ProjectStatus) || undefined,
    stale_only: searchParams.get('stale_only') === 'true',
    sort_by: 'updated_at',
    sort_order: 'desc',
  }), [searchParams]);

  const { data: projects, isLoading, error } = useProjects(filters);

  const handleFilterChange = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (error) {
    return (
      <div className="text-center py-20 text-red-300">
        <span className="text-4xl mb-4 block">🐸💔</span>
        The pond is troubled... Failed to load projects
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Decorative dragonfly */}
      <div className="dragonfly" style={{ top: '15%', left: '10%' }}>🪰</div>
      <div className="dragonfly" style={{ top: '25%', right: '15%', animationDelay: '-3s' }}>🪰</div>

      {/* Cattails */}
      <div className="cattail" style={{ left: '5%' }}>🌾</div>
      <div className="cattail" style={{ right: '8%' }}>🌾</div>

      {/* Pond Title */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-serif text-emerald-100 mb-2">
          🪷 The Project Pond 🪷
        </h1>
        <p className="text-emerald-300/70 italic">
          "Where ideas float and grow..."
        </p>
      </div>

      {/* Filters - styled as pond-side controls */}
      <div className="flex items-center gap-4 flex-wrap justify-center mb-8">
        <select
          value={searchParams.get('department_id') || ''}
          onChange={(e) => handleFilterChange('department_id', e.target.value)}
          className="px-4 py-2 bg-emerald-900/40 border-2 border-emerald-700/50 rounded-full text-sm text-emerald-100 focus:outline-none focus:border-emerald-500 backdrop-blur-sm"
        >
          <option value="">🏢 All Gardens</option>
          {departments?.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>

        <select
          value={searchParams.get('contact_id') || ''}
          onChange={(e) => handleFilterChange('contact_id', e.target.value)}
          className="px-4 py-2 bg-emerald-900/40 border-2 border-emerald-700/50 rounded-full text-sm text-emerald-100 focus:outline-none focus:border-emerald-500 backdrop-blur-sm"
        >
          <option value="">🐸 All Pond Keepers</option>
          {users?.map((u) => (
            <option key={u.id} value={u.id}>{u.displayName}</option>
          ))}
        </select>

        <select
          value={searchParams.get('status') || ''}
          onChange={(e) => handleFilterChange('status', e.target.value)}
          className="px-4 py-2 bg-emerald-900/40 border-2 border-emerald-700/50 rounded-full text-sm text-emerald-100 focus:outline-none focus:border-emerald-500 backdrop-blur-sm"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.value ? STATUS_FLOWERS[opt.value] : '🌼'} {opt.label}
            </option>
          ))}
        </select>

        <label className="flex items-center gap-2 text-sm text-amber-300/80 cursor-pointer">
          <input
            type="checkbox"
            checked={searchParams.get('stale_only') === 'true'}
            onChange={(e) => handleFilterChange('stale_only', e.target.checked ? 'true' : '')}
            className="rounded border-amber-600 bg-amber-900/30 text-amber-500"
          />
          🍂 Wilted only
        </label>

        <a
          href={getExportCsvUrl()}
          className="flex items-center gap-2 px-4 py-2 bg-blue-900/40 border-2 border-blue-700/50 rounded-full text-sm text-blue-200 hover:bg-blue-800/50 transition-colors backdrop-blur-sm"
        >
          <Download size={14} />
          Gather Seeds (CSV)
        </a>
      </div>

      {/* Lily Pad Grid - The Pond */}
      <div className="relative min-h-[60vh] py-8">
        {isLoading ? (
          <div className="text-center py-20 text-emerald-300">
            <span className="text-4xl animate-bounce inline-block">🐸</span>
            <p className="mt-4 italic">Ripples settling...</p>
          </div>
        ) : projects?.length === 0 ? (
          <div className="text-center py-20 text-emerald-300/70">
            <span className="text-6xl mb-4 block">🌊</span>
            <p className="italic">The pond is quiet... no lily pads here</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 px-4">
            {projects?.map((project, index) => {
              const primaryContact = project.contacts?.find((c) => c.isPrimary);
              const padClass = project.is_stale
                ? 'wilted'
                : project.is_warning
                  ? 'warning-pad'
                  : '';
              const showFrog = index % 4 === 0;

              return (
                <Link
                  key={project.id}
                  to={`/projects/${project.id}`}
                  className={`lily-pad ${padClass} block`}
                  style={{
                    animationDelay: `${-index * 0.3}s`,
                    transform: `rotate(${(index % 5 - 2) * 3}deg)`
                  }}
                >
                  {/* Status Flower */}
                  <div className="status-flower">
                    {STATUS_FLOWERS[project.status]}
                  </div>

                  {/* Frog on some lily pads */}
                  {showFrog && <div className="frog-deco">🐸</div>}

                  {/* Content */}
                  <div className="relative z-10 text-center pt-4">
                    <h3 className="font-serif text-white text-lg font-semibold mb-2 leading-tight drop-shadow-lg">
                      {project.name}
                    </h3>

                    <div className="text-emerald-100/80 text-xs mb-2">
                      {project.department_name || 'Unknown Garden'}
                    </div>

                    {primaryContact && (
                      <div className="text-emerald-200/60 text-xs">
                        🐸 {primaryContact.displayName}
                      </div>
                    )}

                    <div className="mt-3 text-emerald-100/50 text-xs">
                      {formatDate(project.updated_at)}
                    </div>

                    {project.is_stale && (
                      <div className="mt-2 text-amber-200 text-xs font-medium">
                        🍂 Needs water!
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
