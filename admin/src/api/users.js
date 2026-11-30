import { supabase } from '../supabase';

/**
 * Invoke the admin-users edge function and surface the real error message.
 * supabase.functions.invoke() wraps non-2xx in a generic FunctionsHttpError;
 * we extract the actual JSON body so the UI can show something useful.
 */
async function invoke(action, body = {}) {
  const { data, error } = await supabase.functions.invoke('admin-users', {
    body: { action, ...body },
  });

  if (error) {
    // FunctionsHttpError carries the real HTTP response in error.context.
    let detail = error.message || 'Edge Function error';
    try {
      const ctx = error.context;
      if (ctx) {
        const status = ctx.status ? ` (HTTP ${ctx.status})` : '';
        if (typeof ctx.json === 'function') {
          const json = await ctx.json();
          detail = json?.error || json?.message || detail;
        }
        detail += status;
      }
    } catch (_) { /* ignore */ }
    throw new Error(detail);
  }

  if (data && !data.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data;
}

export async function listUsers({ page = 1, pageSize = 20, search = '' } = {}) {
  return invoke('list', { page, pageSize, search });
}

export async function suspendUser(userId, hours = 24) {
  return invoke('suspend', { userId, hours });
}

export async function banUser(userId) {
  return invoke('ban', { userId });
}

export async function restoreUser(userId) {
  return invoke('restore', { userId });
}

export async function deleteUser(userId) {
  return invoke('delete', { userId });
}

export async function listPosts({ page = 1, pageSize = 20, search = '', circleId = 'all', authorId = '', expert = 'all', anonymous = 'all', sort = 'newest' } = {}) {
  return invoke('list-posts', { page, pageSize, search, circleId, authorId, expert, anonymous, sort });
}

export async function listPostCircles() {
  return invoke('list-post-circles');
}

export async function createPost(payload) {
  return invoke('create-post', payload);
}

export async function updatePost(postId, payload) {
  return invoke('update-post', { postId, ...payload });
}

export async function deletePost(postId) {
  return invoke('delete-post', { postId });
}

export async function listExpertApplications({ page = 1, pageSize = 20, search = '', status = 'pending' } = {}) {
  return invoke('list-expert-applications', { page, pageSize, search, status });
}

export async function approveExpertApplication(applicationId) {
  return invoke('approve-expert-application', { applicationId });
}

export async function rejectExpertApplication(applicationId, reason) {
  return invoke('reject-expert-application', { applicationId, reason });
}

export async function suspendExpertBadge(applicationId, reason) {
  return invoke('suspend-expert-badge', { applicationId, reason });
}

export async function restoreExpertBadge(applicationId) {
  return invoke('restore-expert-badge', { applicationId });
}

export async function revokeExpertBadge(applicationId, reason) {
  return invoke('revoke-expert-badge', { applicationId, reason });
}

export async function listReports({ page = 1, pageSize = 20, status = 'open', type = 'all' } = {}) {
  return invoke('list-reports', { page, pageSize, status, type });
}

export async function resolveReport(reportId, note = '') {
  return invoke('resolve-report', { reportId, note });
}

export async function dismissReport(reportId, note = '') {
  return invoke('dismiss-report', { reportId, note });
}

export async function listAuditLogs({ page = 1, pageSize = 20, search = '' } = {}) {
  return invoke('list-audit-logs', { page, pageSize, search });
}
