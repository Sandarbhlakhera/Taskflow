import ApiError from "../utils/ApiError.js";
import * as taskService from '../services/taskService.js';

const PRIORITIES=['LOW','MEDIUM','HIGH','CRITICAL'];
const STATUSES=['TODO','IN_PROGRESS','IN_REVIEW','COMPLETED'];

const parseId=(value,label='id')=>{
    const no=Number(value);
    if(!Number.isInteger(no)||no<1) throw new ApiError(400,`Invalid ${label}!`);
    return no;
};

const TITLE=(v)=>{
    const s=typeof v==='string' ?v.trim():'';
    if(s.length<1||s.length>200) throw new ApiError(400,'Title must be 1 to 200 characters!');
    return s;
};

const DESCRIPTION=(v)=>{
    if(v===null) return null;
    if(typeof v!=='string'||v.length>5000) throw new ApiError(400,'Description must be text up to 5000 characters!');
    return v.trim();
};

const DATE=(v,label)=>{
    if(v===null) return null;
    const d=typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)?new Date(`${v}T00:00:00Z`):null;
    if(!d||Number.isNaN(d.getTime())||d.toISOString().slice(0,10)!==v) throw new ApiError(400,`${label} must be a valid date!`);
    return v;
};

const oneOf=(v,list,label)=>{
    if(!list.includes(v)) throw new ApiError(400,`${label} must be one of: ${list.join(', ')}!`);
    return v;
};

const ASSIGNEE=(v)=>(v===null?null:parseId(v,'assigneeId'));

const paging=(q,defaultLimit,maxLimit)=>{
    const limit=Math.min(Math.max(Math.floor(Number(q.limit))||defaultLimit,1),maxLimit);
    const page=Math.max(Math.floor(Number(q.page))||1,1);
    return {limit,page,offset:(page-1)*limit};
};
 
const canManage=(req)=> req.projectRole==='MANAGER'||req.workspaceRole==='ADMIN';

const URL=(v)=>{
     if (v === null) return null;
  const s = typeof v === 'string' ? v.trim() : '';
  if (s === '') return null;                    
  try {
    const u = new URL(s);
    if ((u.protocol === 'http:' || u.protocol === 'https:') && s.length <= 2048) return s;
  } catch{
  throw new ApiError(400, 'The link must be a valid http:// or https:// address.');
  }
};

export const createTask=async(req,res)=>{
    const b=req.body;
    const data={title:TITLE(b.title)};
    if(b.description!==undefined) data.description=DESCRIPTION(b.description);
    if(b.assigneeId!==undefined) data.assigneeId=ASSIGNEE(b.assigneeId);
    if(b.priority!==undefined) data.priority=oneOf(b.priority,PRIORITIES,'priority');
    if(b.status!==undefined) data.status=oneOf(b.status,STATUSES,'status');
    if(b.dueDate!==undefined) data.dueDate=DATE(b.dueDate,'dueDate');
    if(b.url!==undefined) data.url=URL(b.url);

    const task=await taskService.createTask(req.project,req.user,data);
    res.status(201).json({success:true,data:task});
};

export const listTasks=async(req,res)=>{
    const q=req.query;
    const {limit,page,offset}=paging(q,100,200);
    const filters={limit,offset};
    if(q.q) filters.q=String(q.q).trim();
    if(q.status) filters.status=oneOf(q.status,STATUSES,'status');
    if(q.priority) filters.priority=oneOf(q.priority,PRIORITIES,'priority');
    if(q.assigneeId) filters.assigneeId=parseId(q.assigneeId,'assigneeId');
    if(q.mine==='true') filters.assigneeId=req.user.id;
    if(q.dueFrom) filters.dueFrom=DATE(q.dueFrom,'dueFrom');
    if(q.dueTo) filters.dueTo=DATE(q.dueTo,'dueTo');
    if(q.overdue==='true') filters.overdue=true;

    const data=await taskService.listTasks(req.project,filters);
    res.json({success:true,data,meta:{page,limit}});
};

export const getTask=async(req,res)=>{
    res.json({success:true,data:req.task});
};

export const updateTask=async(req,res)=>{
    const b=req.body;
    const data={};
    if(b.title!==undefined) data.title=TITLE(b.title);
    if(b.description!==undefined) data.description=DESCRIPTION(b.description);
    if(b.assigneeId!==undefined) data.assigneeId=ASSIGNEE(b.assigneeId);
    if(b.priority!==undefined) data.priority=oneOf(b.priority,PRIORITIES,'priority');
    if(b.dueDate!==undefined) data.dueDate=DATE(b.dueDate,'dueDate');
    if(b.url!==undefined) data.url=URL(b.url);
    if(Object.keys(data).length===0) throw new ApiError(400,'Send at least one field to update!');
    res.json({success:true,data:await taskService.updateTask(req.task,req.user,data)});
};

export const moveTask=async(req,res)=>{
    const status=oneOf(req.body.status,STATUSES,'status');
    let position;
    if(req.body.position!==undefined){
        position=Number(req.body.position);
        if(!Number.isFinite(position)||position<0) throw new ApiError(400,'position must be a number, 0 or more!');
    }
    const data=await taskService.moveTask(req.task,req.project,req.user,{status,position},canManage(req));
    res.json({success:true,data});
};

export const archiveTask=async(req,res)=>{
    res.json({success:true,data:await taskService.setArchived(req.task.id,true)});
};

export const unarchiveTask=async(req,res)=>{
    res.json({success:true,data:await taskService.setArchived(req.task.id,false)});
};

export const listActivity=async(req,res)=>{
    const {limit,page,offset}=paging(req.query,50,100);
    const data=await taskService.listActivity(req.task.id,{limit,offset});
    res.json({success:true,data,meta:{page,limit}});
};