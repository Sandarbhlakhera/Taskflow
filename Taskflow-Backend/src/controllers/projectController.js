import ApiError from "../utils/ApiError.js";
import * as projectService from '../services/projectService.js';

const PRIORITIES=['LOW','MEDIUM','HIGH','CRITICAL'];
const STATUSES=['PLANNING','ACTIVE','ON_HOLD','COMPLETED'];

const parseId=(value,label='id')=>{
    const no=Number(value);
    if(!Number.isInteger(no)||no<1) throw new ApiError(400,`Invalid ${label}!`);
    return no;
};

const NAME=(v)=>{
    const s=typeof v==='string'?v.trim():'';
    if(s.length<2||s.length>150) throw new ApiError(400,'Project name must be 2 to 15 chars!');
    return s;
};

const DESCRIPTION=(v)=>{
    if(v===null) return null;
    if(typeof v!=='string'||v.length>2000) throw new ApiError(400,'Description must be text up to 2000 chars!');
    return v.trim();
};

const DATE=(v,label)=>{
    if(v===null) return null;
    const d=typeof v==='string'&& /^\d{4}-\d{2}-\d{2}$/.test(v)?new Date(`${v}T00:00:00Z`):null;
    if(!d||Number.isNaN(d.getTime())||d.toISOString().slice(0,10)!==v) throw new ApiError(400,`${label} must be a valid date!`);
    return v;
};

const oneOf=(v,list,label)=>{
    if(!list.includes(v)) throw new ApiError(400,`${label} must be one of: ${list.join(', ')}!`);
    return v;
};

export const createProject=async(req,res)=>{
    const b=req.body;
    const data={name:NAME(b.name),managerId:parseId(b.managerId,'managerId'),};
    if(b.description!==undefined)data.description=DESCRIPTION(b.description);
    if(b.startDate!==undefined)data.startDate=DATE(b.startDate,'startDate');
    if(b.deadline!==undefined)data.deadline=DATE(b.deadline,'deadline');
    if(b.priority!==undefined)data.priority=oneOf(b.priority,PRIORITIES,'priority');
    if(b.memberIds!==undefined){
        if(!Array.isArray(b.memberIds)) throw new ApiError(400,'memberIds must be list of user ids!');
        data.memberIds=[...new Set(b.memberIds.map((id)=>parseId(id,'member id')))];
    }
    const project=await projectService.createProject(req.params.workspaceId,data);
    res.status(201).json({success:true,data:project});
};

export const listProjects=async(req,res)=>{
    const q=req.query;
    const limit=Math.min(Math.max(Math.floor(Number(q.limit))||20,1),100);
    const page=Math.max(Math.floor(Number(q.page))||1,1);
    const filters={limit,offset:(page-1)*limit,includeArchived:q.includeArchived=='true'};
    if(q.q) filters.q=String(q.q).trim();
    if(q.status) filters.status=oneOf(q.status,STATUSES,'status');
    if(q.managerId) filters.managerId=parseId(q.managerId,'managerId');
    if(q.from) filters.from=DATE(q.from,'from');
    if(q.to) filters.to=DATE(q.to,'to');

    const data=await projectService.listProjects(req.workspaceId,req.workspaceRole,req.user.id,filters);
    res.json({success:true,data,meta:{page,limit}});
};

export const getProject=async(req,res)=>{
    res.json({success:true,data:await projectService.getProject(req.project,req.projectRole,req.workspaceRole)});
};

export const updateProject=async(req,res)=>{
    const b=req.body;
    const data={};
    if(b.name!==undefined)data.name=NAME(b.name);
    if(b.description!==undefined)data.description=DESCRIPTION(b.description);
    if(b.startDate!==undefined)data.startDate=DATE(b.startDate,'startDate');
    if(b.deadline!==undefined)data.deadline=DATE(b.deadline,'deadline');
    if(b.priority!==undefined)data.priority=oneOf(b.priority,PRIORITIES,'priority');
    if(b.status!==undefined)data.status=oneOf(b.status,STATUSES,'status');
    if(Object.keys(data).length===0) throw new ApiError(400,'Send at least one field to update!');

    res.json({success:true,data:await projectService.updateProject(req.project,data)});
};

export const archiveProject=async(req,res)=>{
    res.json({success:true,data:await projectService.setArchived(req.project.id,true)});
};

export const unarchiveProject=async(req,res)=>{
    res.json({success:true,data:await projectService.setArchived(req.project.id,false)});
};

export const listMembers=async(req,res)=>{
    res.json({success:true,data:await projectService.listMembers(req.project.id)});
};

export const addMember=async(req,res)=>{
    res.status(201).json({success:true,data:await projectService.addMember(req.project,parseId(req.body.userId,'userId'))});
};

export const removeMember=async(req,res)=>{
    await projectService.removeMember(req.project,parseId(req.params.userId,'user id'));
    res.json({success:true,message:'Member removed from the project!!!'});
};

export const changeManager=async(req,res)=>{
    if(req.workspaceRole!=='ADMIN') throw new ApiError(403,'Only a workspace admin can change the project manager!');
    res.json({success:true,data:await projectService.changeManager(req.project,parseId(req.body.userId,'userId'))});
};

export const getArchivedProjects = async (req, res) => {
    const projects = await projectService.getArchivedProjects(req.params.workspaceId, req.workspaceRole);
    res.json({success: true,data: projects});
};