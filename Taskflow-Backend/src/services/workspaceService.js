import {pool} from '../config/db.js';
import * as User from '../models/User.js';
import * as Workspace from '../models/Workspace.js';
import * as WorkspaceMember from '../models/WorkspaceMember.js';
import ApiError from '../utils/ApiError.js';
export const roles=['ADMIN','MEMBER'];

export const createWorkspace=async(userId,name)=>{
    const client=await pool.connect();
    try{
        await client.query('BEGIN');
        const workspace=await Workspace.create({name,createdBy:userId},client);
        await WorkspaceMember.add({workspaceId:workspace.id,userId,role:'ADMIN'},client);
        await client.query('COMMIT');
        return {...workspace,role:'ADMIN'};
    }catch(err){
        await client.query('ROLLBACK');
        throw err;
    }finally{
        client.release();
    }
};

async function requireMember(workspaceId,userId) {
    if(!(await Workspace.findById(workspaceId))) throw new ApiError(404,'Workspace not Found!');
    const mem=await WorkspaceMember.find(workspaceId,userId);
    if(!mem||mem.status!=='ACTIVE') throw new ApiError(403,'You are not a member of this workspace!!!');
    return mem;
};

async function requireAdmin(workspaceId,userId){
    const mem=await requireMember(workspaceId,userId);
    if(mem.role!=='ADMIN') throw new ApiError(403,'Only a workspace admin can perform this action!');
    return mem;
};

const activeAdminCount=async(workspaceId)=>{
    (await WorkspaceMember.listByWorkspace(workspaceId)).filter((mem)=>mem.role==='ADMIN'&& mem.status==='ACTIVE').length;
};

async function requireTarget(workspaceId,targetUserId){
    const target=await WorkspaceMember.find(workspaceId,targetUserId);
    if(!target||target.status!=='ACTIVE') throw new ApiError(404,'User is not the active member of the workspace!!');
    return target; 
};

export const listMine=(userId)=> Workspace.listForUser(userId);

export const getWorkspace=async(workspaceId,userId)=>{
    const mem=await requireMember(workspaceId,userId);
    return {...(await Workspace.findById(workspaceId)),role:mem.role};
};

export const listMembers=async(workspaceId,userId)=>{
    await requireMember(workspaceId,userId);
    return WorkspaceMember.listByWorkspace(workspaceId);
};

export const updateWorkspace=async(workspaceId,userId,data)=>{
    await requireAdmin(workspaceId,userId);
    return Workspace.update(workspaceId,data);
};

export const addMember=async(workspaceId,actorId,{email,role})=>{
    await requireAdmin(workspaceId,actorId);
    const user=await User.findByEmail(email);
    if(!user) throw new ApiError(404,'No account with that email. They need to register first');
    if(!user.is_active) throw new ApiError(400,'That account is deactivated!');

    const existing=await WorkspaceMember.find(workspaceId,user.id);
    if(existing && existing.status==='ACTIVE') throw new ApiError(409,'That user is already a member!');

    const member=await WorkspaceMember.add({workspaceId,userId:user.id,role});
    return {...member,name:user.name,email:user.email};
};

export const changeRole=async(workspaceId,actorId,targetUserId,role)=>{
    await requireAdmin(workspaceId,actorId);
    const target=await requireTarget(workspaceId,targetUserId);
    if(target.role==='ADMIN'&&role!=='ADMIN'&&(await activeAdminCount(workspaceId))<=1){
        throw new ApiError(400,'A workspace must consist of atleat one admin!');
    }
    return WorkspaceMember.updateRole(workspaceId,targetUserId,role);
};

export const removeMember=async(workspaceId,actorId,targetUserId)=>{
    await requireAdmin(workspaceId,actorId);
    const target=await requireTarget(workspaceId,targetUserId);
    if(target.role==='ADMIN'&&(await activeAdminCount(workspaceId))<=1){
        throw new ApiError(400,'A workspace must consist of atleast one admin!');
    }
    return WorkspaceMember.setStatus(workspaceId,targetUserId,'REMOVED');
};