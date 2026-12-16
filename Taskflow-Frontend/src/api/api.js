import client from "./client";

export const api={
    updateUser: (id, body) => client.patch(`/users/${id}`, body),
    workspaces:()=> client.get('/workspaces'),
    workspaceMembers:(wid)=> client.get(`/workspaces/${wid}/members`),
    addWorkspaceMember:(wid,body)=> client.post(`/workspaces/${wid}`,body),
    changeMemberRole:(wid,userId,role)=> client.patch(`/workspaces/${wid}/members/${userId}`,{role}),
    removeMember:(wid,userId)=> client.delete(`/workspaces/${wid}/members/${userId}`),
    projects:(wid,params)=> client.get(`/workspaces/${wid}/projects`,{params}),
    project:(id)=> client.get(`/projects/${id}`),
    createProject:(wid,body)=> client.post(`/workspaces/${wid}/projects`,body),
    updateProject: (id, body) => client.patch(`/projects/${id}`, body),
    archiveProject: (id) => client.patch(`/projects/${id}/archive`),
    getArchiveProject: (wsId) =>client.get(`/workspaces/${wsId}/projects/archived`),
    projectMembers:(id)=> client.get(`/projects/${id}/members`),
    addProjectMember: (id, userId) => client.post(`/projects/${id}/members`, { userId }),
    removeProjectMember: (id, userId) => client.delete(`/projects/${id}/members/${userId}`),
    changeManager: (id, userId) => client.put(`/projects/${id}/manager`, { userId }),
    task:(pid,params)=> client.get(`/projects/${pid}/tasks`,{params}),
    addTask:(pid,body)=> client.post(`/projects/${pid}/tasks`,body),
    moveTask:(id,status,position)=> client.patch(`/tasks/${id}/status`,{status,position}),
    updateTask: (id, body) => client.patch(`/tasks/${id}`, body),
    archiveTask: (id) => client.patch(`/tasks/${id}/archive`),
    unArchiveTask:(id) => client.patch(`/tasks/${id}/unarchive`),
    activity:(id)=> client.get(`/tasks/${id}/activity`),
    workspaceActivity: (wid, params) => client.get(`/workspaces/${wid}/activity`, { params,envelope:true }),
    comments:(taskId)=> client.get(`/tasks/${taskId}/comments`),
    addComment:(taskId,body)=> client.post(`/tasks/${taskId}/comments`,{body}),
    dashboard:(wid)=> client.get(`/workspaces/${wid}/dashboard`),
    notifications:()=> client.get('/notifications'),
    unreadCount:()=> client.get('/notifications/unread-count').then((r)=> r.unreadCount),
    markRead:(id)=> (id==='all'?client.patch('/notifications/read-all'):client.patch(`/notifications/${id}/read`)),
    attachments: (taskId) => client.get(`/tasks/${taskId}/attachments`),
    deleteAttachment: (taskId, id) => client.delete(`/tasks/${taskId}/attachments/${id}`),
    uploadAttachment: (taskId, file) => {
    const fd = new FormData();
    fd.append('file', file);                       
    return client.post(`/tasks/${taskId}/attachments`, fd);
    },
    downloadAttachment: async (taskId, a) => {
    const res = await client.get(`/tasks/${taskId}/attachments/${a.id}/download`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = a.fileName;
    link.click();
    URL.revokeObjectURL(url);
    },
    updateMe:(body)=> client.patch('/users/me',body),
    forgotPassword:(email)=> client.post('/auth/forgot-password',{email}),
    resetPassword:(token,password)=>client.post('/auth/reset-password',{token,password}),
    startTimer: (taskId) => client.post(`/tasks/${taskId}/timer/start`),
    activeTimers: (projectId) => client.get('/timers/active', { params: projectId ? { projectId } : {} }),
    pauseTimer: (id) => client.post(`/timers/${id}/pause`),
    resumeTimer: (id) => client.post(`/timers/${id}/resume`),
    stopTimer: (id) => client.post(`/timers/${id}/stop`),
    taskTime: (taskId) => client.get(`/tasks/${taskId}/time`),
    editTimeNote: (taskId, entryId, note) => client.patch(`/tasks/${taskId}/time/${entryId}`, { note }),
    deleteTimeEntry: (taskId, entryId) => client.delete(`/tasks/${taskId}/time/${entryId}`),
    bugs: (wid, params) => client.get(`/workspaces/${wid}/bugs`, { params }),
    bug: (id) => client.get(`/bugs/${id}`),
    reportBug: (projectId, body) => client.post(`/projects/${projectId}/bugs`, body),
    updateBug: (id, body) => client.patch(`/bugs/${id}`, body),
    timesheet: (wid, from, to, scope) => client.get(`/workspaces/${wid}/timesheet`, { params: { from, to, scope } }),
};
const ORIGIN = (import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000').replace(/\/$/, '');
export const fileUrl = (p) => (!p ? '' : /^https?:\/\//i.test(p) ? p : `${ORIGIN}${p}`);
