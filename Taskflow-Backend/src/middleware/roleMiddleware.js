import ApiError from '../utils/ApiError.js';
import * as Workspace from '../models/Workspace.js';
import * as WorkspaceMember from '../models/WorkspaceMember.js';
import * as Project from '../models/Project.js';
import * as ProjectMember from '../models/ProjectMember.js';
import * as Task from '../models/Task.js';
const toId=(value,label)=>{
    const no=Number(value);
    if(!Number.isInteger(no)||no<1) throw new ApiError(400,`Invalid ${label}!`);
    return no;
};

async function loadWorkspaceMembership(workspaceId,userId){
    if(!(await Workspace.findById(workspaceId))) throw new ApiError(404,'Workspace not found!');
    const mem=await WorkspaceMember.find(workspaceId,userId);
    if(!mem||mem.status!=='ACTIVE') throw new ApiError(403,'You are not a member of this workspace!');
    return mem;
};

export const requireWorkspaceRole=(...roles)=>async(req,res,next)=>{
    const workspaceId=toId(req.params.workspaceId,'workspace_id');
    const membership=await loadWorkspaceMembership(workspaceId,req.user.id);

    if(roles.length && !roles.includes(membership.role)) throw new ApiError(403,'You do not have permission to do this!');
    req.workspaceId=workspaceId;
    req.workspaceRole=membership.role;
    next();
};   

export const requireProjectRole=(...roles)=>async(req,res,next)=>{
    const projectId=toId(req.params.projectId ?? req.params.id,'project id');
    const project=await Project.findById(projectId);
    if(!project) throw new ApiError(404,'Project not found!');
    const membership=await loadWorkspaceMembership(project.workspaceId,req.user.id);
    const projectRole=await ProjectMember.getRole(projectId,req.user.id);
    const allowed=membership.role==='ADMIN'||(projectRole!==undefined&&(roles.length===0||roles.includes(projectRole)));
    if(!allowed) throw new ApiError(403,'You do not have permission to do this in this project!');
    req.project=project;
    req.workspaceRole=membership.role;
    req.projectRole=projectRole;
    next();
};

export const requireTaskRole=(...roles)=>async(req,res,next)=>{
    const task=await Task.findById(toId(req.params.taskId??req.params.id,'task id'));
    if(!task) throw new ApiError(404,'Task not found!');

    const project=await Project.findById(task.projectId);
    const membership=await loadWorkspaceMembership(project.workspaceId,req.user.id);
    const projectRole=await ProjectMember.getRole(project.id,req.user.id);
    const allowed=membership.role==='ADMIN'||(projectRole!==undefined&&(roles.length===0||roles.includes(projectRole)));
    if(!allowed) throw new ApiError(403,'You do not have permission to do this in this project!');
    req.task=task;
    req.project=project;
    req.workspaceRole=membership.role;
    req.projectRole=projectRole;
    next();
};