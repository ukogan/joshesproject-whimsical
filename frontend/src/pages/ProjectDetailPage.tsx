import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit, Trash2, ExternalLink, AlertCircle, Clock } from 'lucide-react';
import { useProject, useDeleteProject } from '../hooks/useProjects';
import StatusBadge from '../components/shared/StatusBadge';

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: project, isLoading, error } = useProject(id ? Number(id) : undefined);
  const deleteProject = useDeleteProject();

  const handleDelete = async () => {
    if (!project) return;
    if (!confirm(`Delete "${project.name}"? This cannot be undone.`)) return;

    try {
      await deleteProject.mutateAsync(project.id);
      navigate('/projects');
    } catch {
      alert('Failed to delete project');
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return <div className="text-gray-400">Loading...</div>;
  }

  if (error || !project) {
    return <div className="text-red-400">Project not found</div>;
  }

  const primaryContacts = project.contacts?.filter((c) => c.isPrimary) || [];
  const otherContacts = project.contacts?.filter((c) => !c.isPrimary) || [];

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link
            to="/projects"
            className="flex items-center gap-1 text-gray-400 hover:text-white text-sm mb-2"
          >
            <ArrowLeft size={14} />
            Back to projects
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold text-white">{project.name}</h1>
            {project.is_stale && (
              <span className="flex items-center gap-1 px-2 py-0.5 bg-red-900/30 text-red-400 rounded text-xs">
                <AlertCircle size={12} />
                Stale
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to={`/projects/${project.id}/edit`}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#111] border border-[#2a2a2a] rounded text-sm text-gray-400 hover:text-white hover:border-[#3a3a3a] transition-colors"
          >
            <Edit size={14} />
            Edit
          </Link>
          <button
            onClick={handleDelete}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#111] border border-[#2a2a2a] rounded text-sm text-gray-400 hover:text-red-400 hover:border-red-900 transition-colors"
          >
            <Trash2 size={14} />
            Delete
          </button>
        </div>
      </div>

      {/* Status and Department */}
      <div className="flex items-center gap-4">
        <StatusBadge status={project.status} />
        {project.department_name && (
          <span className="text-gray-400 text-sm">{project.department_name}</span>
        )}
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Progress Summary */}
          <div className="bg-[#111] border border-[#2a2a2a] rounded p-4">
            <h2 className="text-sm font-medium text-gray-400 mb-2">Progress Summary</h2>
            <p className="text-white whitespace-pre-wrap">
              {project.progress_summary || 'No summary provided.'}
            </p>
          </div>

          {/* Links */}
          {(project.website_url || project.slack_channel) && (
            <div className="bg-[#111] border border-[#2a2a2a] rounded p-4">
              <h2 className="text-sm font-medium text-gray-400 mb-2">Links</h2>
              <div className="space-y-2">
                {project.website_url && (
                  <a
                    href={project.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-blue-400 hover:underline"
                  >
                    <ExternalLink size={14} />
                    {project.website_url}
                  </a>
                )}
                {project.slack_channel && (
                  <a
                    href={project.slack_channel}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-blue-400 hover:underline"
                  >
                    # Slack Channel
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Recent History */}
          {project.recentHistory && project.recentHistory.length > 0 && (
            <div className="bg-[#111] border border-[#2a2a2a] rounded p-4">
              <h2 className="text-sm font-medium text-gray-400 mb-3">Recent Changes</h2>
              <div className="space-y-3">
                {project.recentHistory.map((entry) => (
                  <div key={entry.id} className="flex items-start gap-3 text-sm">
                    <Clock size={14} className="text-gray-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="text-gray-400">{entry.changedByName}</span>
                      <span className="text-gray-500"> changed </span>
                      <span className="text-white">{entry.fieldName}</span>
                      {entry.oldValue && (
                        <>
                          <span className="text-gray-500"> from </span>
                          <span className="text-gray-400">{entry.oldValue}</span>
                        </>
                      )}
                      <span className="text-gray-500"> to </span>
                      <span className="text-white">{entry.newValue}</span>
                      <div className="text-gray-500 text-xs mt-0.5">
                        {formatDate(entry.changedAt)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right column - Sidebar */}
        <div className="space-y-6">
          {/* Contacts */}
          <div className="bg-[#111] border border-[#2a2a2a] rounded p-4">
            <h2 className="text-sm font-medium text-gray-400 mb-3">Contacts</h2>
            {primaryContacts.length > 0 && (
              <div className="mb-3">
                <div className="text-xs text-gray-500 mb-1">Primary</div>
                {primaryContacts.map((contact) => (
                  <div key={contact.id} className="text-white text-sm">
                    {contact.displayName}
                  </div>
                ))}
              </div>
            )}
            {otherContacts.length > 0 && (
              <div>
                <div className="text-xs text-gray-500 mb-1">Other</div>
                {otherContacts.map((contact) => (
                  <div key={contact.id} className="text-gray-400 text-sm">
                    {contact.displayName}
                  </div>
                ))}
              </div>
            )}
            {!project.contacts?.length && (
              <div className="text-gray-500 text-sm">No contacts assigned</div>
            )}
          </div>

          {/* Metadata */}
          <div className="bg-[#111] border border-[#2a2a2a] rounded p-4">
            <h2 className="text-sm font-medium text-gray-400 mb-3">Details</h2>
            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-gray-500">Stale threshold</dt>
                <dd className="text-white">{project.stale_threshold_days} days</dd>
              </div>
              <div>
                <dt className="text-gray-500">Created</dt>
                <dd className="text-white">{formatDate(project.created_at)}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Last updated</dt>
                <dd className="text-white">{formatDate(project.updated_at)}</dd>
              </div>
              {project.updated_by_name && (
                <div>
                  <dt className="text-gray-500">Updated by</dt>
                  <dd className="text-white">{project.updated_by_name}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
