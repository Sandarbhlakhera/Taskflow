import { pool } from "../config/db.js";
import * as ProjectMember from '../models/ProjectMember.js';
import * as Notification from '../models/Notifications.js';
import * as Task from '../models/Task.js';
import * as TaskActivity from '../models/TaskActivity.js';
import * as Project from '../models/Project.js';
import ApiError from "../utils/ApiError.js";

const LABEL={TODO:'To Do',IN_PROGRESS:'In Progress',IN_REVIEW:'In Review',COMPLETED:'Completed'};
async function withTransaction(fn){
    const client=await pool.connect();
    try{
        await client.query('BEGIN');
        const result=await fn(client);
        await client.query('COMMIT');
        return result;
    }catch(err){
        await client.query('ROLLBACK');
        throw err;
    }finally{
        client.release();
    }
}

async function requireProjectMember(projectId,userId){
    if(!(await ProjectMember.isMember(projectId,userId))) throw new ApiError(400,'The assignee must be a member of this project!');
}

const requireNotArchived=(task)=>{
    if(task.isArchived) throw new ApiError(400,'This task is archived. Restore it first!');
};

async function syncProjectStatus(projectId, db) {
    const { total, incomplete } =
        await Task.getProjectTaskCounts(projectId, db);

    const status =
        total > 0 && incomplete === 0
            ? 'COMPLETED'
            : 'ACTIVE';

    await Project.updateStatus(projectId, status, db);
};

async function notify(client,userIds,actorId,{type,message,taskId}){
    for(const userId of new Set(userIds.filter(Boolean))){
        if(userId!==actorId) await Notification.create({userId,type,message,taskId},client);
    }
}

export const createTask=async(project,actor,data)=>{
    if(data.assigneeId) await requireProjectMember(project.id,data.assigneeId);
    return withTransaction(async (client)=>{
        const task=await Task.create({projectId:project.id,...data,createdBy:actor.id},client);
        await TaskActivity.log({taskId:task.id,actorId:actor.id,action:'created',newValue:task.title},client);
        if(task.assigneeId){ await TaskActivity.log({taskId:task.id,actorId:actor.id,action:'assigned',newValue:task.assignee},client);
        await notify(client,[task.assigneeId],actor.id,{type:'assigned',message:`${actor.name} assigned you "${task.title}!"`,taskId:task.id});
    }
    return task;
    });
};

export const listTasks=(project,filters)=>Task.list({projectId:project.id,...filters});

export const updateTask=async(task,actor,data)=>{
    requireNotArchived(task);
    if(data.assigneeId) await requireProjectMember(task.projectId,data.assigneeId);
    return withTransaction(async(client)=>{
        const updated=await Task.update(task.id,data,client);
        if(data.assigneeId!==undefined&&data.assigneeId!==task.assigneeId){
            await TaskActivity.log({taskId:task.id,actorId:actor.id,action:'assigned',oldValue:task.assignee,newValue:updated.assignee},client);
            await notify(client,[updated.assigneeId],actor.id,{type:'assigned',message:`${actor.name} assigned you "${updated.title}"!`,taskId:task.id});
        }
        if(data.dueDate!==undefined&&data.dueDate!==task.dueDate){
            await TaskActivity.log({taskId:task.id,actorId:actor.id,action:'due_date_changed',oldValue:task.dueDate,newValue:data.dueDate},client);
            await notify(client,[updated.assigneeId],actor.id,{type:'due_changed',taskId:task.id,message:`${actor.name} changed the due date of "${updated.title}" to ${data.dueDate??'no date'}!`,});
        }
        return updated;
    });
};

// export const moveTask=async(task,project,actor,{status,position},canManage)=>{
//     requireNotArchived(task);
//     if(!canManage&&task.assigneeId!==actor.id) throw new ApiError(403,'You can only move tasks assigned to you!');
//     const statusChanged=status!==task.status;
//     if(!statusChanged&&position===undefined) return task;
//     return withTransaction(async(client)=>{
//         const updated=await Task.updateStatus(task.id,status,position,client);
//         if(statusChanged){
//             await TaskActivity.log({taskId:task.id,actorId:actor.id,action:'status_changed',oldValue:task.status,newValue:status},client);
//             await notify(client,[task.assigneeId,project.managerId],actor.id,{type:'status_changed',taskId:task.id,message:`${actor.name} moved "${task.title}" from ${LABEL[task.status]} to ${LABEL[status]}!`,});
//         }
//         return updated;
//     });
// };


export const moveTask = async (task, project, actor, { status, position }, canManage) => {
    requireNotArchived(task);

    if (!canManage && task.assigneeId !== actor.id) {
        throw new ApiError(403, 'You can only move tasks assigned to you!');
    }

    const statusChanged = status !== task.status;

    if (!statusChanged && position === undefined) return task;

    return withTransaction(async (client) => {
        const updated = await Task.updateStatus(
            task.id,
            status,
            position,
            client
        );

        if (statusChanged) {
            await TaskActivity.log({
                taskId: task.id,
                actorId: actor.id,
                action: 'status_changed',
                oldValue: task.status,
                newValue: status
            }, client);

            await notify(
                client,
                [task.assigneeId, project.managerId],
                actor.id,
                {
                    type: 'status_changed',
                    taskId: task.id,
                    message: `${actor.name} moved "${task.title}" from ${LABEL[task.status]} to ${LABEL[status]}!`
                }
            );
            await syncProjectStatus(task.projectId, client);
        }
        return updated;
    });
};

export const setArchived=async(taskId,isArchived)=>{
    return Task.archive(taskId,isArchived);
};

export const listActivity=async(taskId,paging)=>{
   return TaskActivity.listByTask(taskId,paging);
};

