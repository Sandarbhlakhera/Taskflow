import { pool } from '../config/db.js';
import * as WorkspaceMember from '../models/WorkspaceMember.js';
import * as Project from '../models/Project.js';
import * as ProjectMember from '../models/ProjectMember.js';
import ApiError from '../utils/ApiError.js';
async function requireWorkspaceMember(workspaceId,userId,label='That user'){
    const mem=await WorkspaceMember.find(workspaceId,userId);
    if(!mem) throw new ApiError(400,`${label} is not an active member of this wokrspace!`);
    return mem;
};

const checkDates=(start,end)=>{
    if(start&&end&end<start) throw new ApiError(400,'The deadline cannot be before the start date!');
};

export const createProject=async(workspaceId,data)=>{
    const {managerId,memberIds=[],...fields}=data;
    checkDates(fields.startDate,fields.deadline);
    await requireWorkspaceMember(workspaceId,managerId,'The manager');
    for(const id of memberIds) await requireWorkspaceMember(workspaceId,id,`User ${id}`);
    const client=await pool.connect();
    try{
        await client.query('BEGIN');
        const project=await Project.create({workspaceId,...fields},client);
        await ProjectMember.setManager(project.id,managerId,client);
        for(const id of memberIds){
            if(id!==managerId)await ProjectMember.add(project.id,id,'MEMBER',client);
        }
        await client.query('COMMIT');
        return Project.findById(project.id);
    }catch(err){
        await client.query('ROLLBACK');
        throw err;
    }finally{
        client.release();
    }
};

export const listProjects=(workspaceId,workspaceRole,userId,filters)=>{
    const isAdmin=workspaceRole==='ADMIN';
    return Project.list({workspaceId,...filters,memberId:isAdmin?undefined:userId,includeArchived:isAdmin&&filters.includeArchived,});
};

export const getProject=async(project,projectRole,workspaceRole)=>{
    return ({...project,myRole:projectRole??workspaceRole,members:await ProjectMember.listByProject(project.id),});
};

export const updateProject=async(project,data)=>{
    checkDates(data.startDate!==undefined?data.startDate:project.startDate,data.deadline!==undefined?data.deadline:project.deadline,);
    return Project.update(project.id,data);
};

export const setArchived=(projectId,isArchived)=>Project.archive(projectId,isArchived);

export const listMembers=(projectId)=>ProjectMember.listByProject(projectId);

export const addMember=async(project,userId)=>{
    await requireWorkspaceMember(project.workspaceId,userId);
    if((await ProjectMember.getRole(project.id,userId))!==undefined) throw new ApiError(409,'User already involved in this project!');
    return ProjectMember.add(project.id,userId,'MEMBER');
};

export const removeMember=async(project,userId)=>{
    const role=await ProjectMember.getRole(project.id,userId);
    if(role===undefined) throw new ApiError(404,'User not in this project!');
    if(role==='MANAGER') throw new ApiError(400,'Assign a different manager before removing the current one!');
    await ProjectMember.remove(project.id,userId);
};

export const changeManager=async(project,userId)=>{
    await requireWorkspaceMember(project.workspaceId,userId,'The new Manager');
    const client=await pool.connect();
    try{
        await client.query('BEGIN');
        await ProjectMember.setManager(project.id,userId,client);
        await client.query('COMMIT');
    }catch(err){
        await client.query('ROLLBACK');
        throw err;
    }finally{
        client.release();
    }
    return Project.findById(project.id);
};

export const getArchivedProjects = async (workspaceId, workspaceRole) => {
    if (workspaceRole !== 'ADMIN') {
        throw new ApiError(403, 'Only workspace admins can view archived projects!');
    }
    return Project.getArchivedProjects(workspaceId);
};
