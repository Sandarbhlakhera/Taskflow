export const STATUSES=['TODO','IN_PROGRESS','IN_REVIEW','COMPLETED'];
export const STATUS_LABEL={TODO:'To Do',IN_PROGRESS:'In Progress',IN_REVIEW:'In Review',COMPLETED:'Completed'};
export const PRIORITIES=['LOW','MEDIUM','HIGH','CRITICAL'];
export const PRIORITY_LABEL={LOW:'Low',MEDIUM:'Medium',HIGH:'High',CRITICAL:'Critical'};
export const PROJECT_STATUSES=['PLANNING','ACTIVE','ON_HOLD','COMPLETED'];
export const PROJECT_STATUS_LABEL={PLANNING:'Planning',ACTIVE:'Active',ON_HOLD:'On Hold',COMPLETED:'Completed'};
export const isOverdue=(t)=> !!t.dueDate&&t.status!=='COMPLETED'&&t.dueDate<new Date().toISOString().slice(0,10);
export const BUG_STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
export const BUG_STATUS_LABEL = { OPEN: 'Open', IN_PROGRESS: 'In progress', RESOLVED: 'Resolved', CLOSED: 'Closed' };