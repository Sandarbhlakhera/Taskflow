import ApiError from "../utils/ApiError.js";
import * as Comment from '../models/Comment.js';
import * as ProjectMember from '../models/ProjectMember.js'; 
import { findMentions } from "../utils/mentions.js";
import { withTransaction } from "../utils/withTransaction.js";
import { notifyUsers } from "./notificationService.js";

const requireNotArchived=(task)=>{
    if(task.isArchived) throw new ApiError(400,'This task is arcived. Restore it!');
};

async function loadComment(task,commentId){
    const comment=await Comment.findById(commentId);
    if(!comment||comment.taskId!==task.id) throw new ApiError(404,'Comment not found!');
    return comment;
}

export const listComments=async(taskId,paging)=> Comment.listByTask(taskId,paging);

export const addComment=async(task,actor,body)=>{
    requireNotArchived(task);
    const members=await ProjectMember.listByProject(task.projectId);
    const mentioned=findMentions(body,members);
    return withTransaction(async(client)=>{
        const comment=await Comment.create({taskId:task.id,userId:actor.id,body},client);
        await notifyUsers(client,mentioned,actor.id,{type:'mention',taskId:task.id,message:`${actor.name} mentioned you in "${task.title}"!`,});
        await notifyUsers(client,[task.assigneeId].filter((id)=>!mentioned.includes(id)),actor.id,{type:'comment',taskId:task.id,message:`${actor.name} commented on "${task.title}"!`});
        return comment;
    });
};

export const editComment=async(task,actor,commentId,body)=>{
    requireNotArchived(task);
    const comment=await loadComment(task,commentId);
    if(comment.userId!==actor.id) throw new ApiError(403,'You can only edit your comments!');
    if(comment.body===body) return comment;

    const members=await ProjectMember.listByProject(task.projectId);
    const before=new Set(findMentions(comment.body,members));
    const added=findMentions(body,members).filter((id)=>!before.has(id));
    return withTransaction(async (client)=>{
        const updated=await Comment.update(comment.id,body,client);
        await notifyUsers(client,added,actor.id,{type:'mention',taskId:task.id,message:`${actor.name} mentioned you in "${task.title}"!`});
        return updated;
    });
};

export const deleteComment=async(task,actor,commentId,canModerate)=>{
    const comment=await loadComment(task,commentId);
    if(comment.userId!==actor.id&&!canModerate) throw new ApiError(403,'You can only delete your own comments!');
    await Comment.remove(comment.id);
};