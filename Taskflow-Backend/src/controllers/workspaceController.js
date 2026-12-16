import ApiError from "../utils/ApiError.js";
import * as workspaceService from '../services/workspaceService.js';

const parseId=(value,label='id')=>{
    const no=Number(value);
    if(!Number.isInteger(no)||no<1) throw new ApiError(400,'Invalid user id');
    return no;
};

const Name=(value)=>{
    const name=typeof value==='string'?value.trim():'';
    if(name.length<2||name.length>100) throw new ApiError(400,'Name must be 2 to 100 characters!');
    return name;
};

const ROLE=(value)=>{
    if(!workspaceService.roles.includes(value)) throw new ApiError(400,`Role must be one of one of : ${workspaceService.roles.join(', ')}!`);
    return value;
};

export const createWorkspace=async(req,res)=>{
    const data=await workspaceService.createWorkspace(req.user.id,Name(req.body.name));
    res.status(201).json({success:true,data});
};

export const listOfWorkspaces=async(req,res)=>{
    res.json({success:true,data:await workspaceService.listMine(req.user.id)});
};

export const getWorkspace=async(req,res)=>{
    res.json({success:true,data:await workspaceService.getWorkspace(parseId(req.params.id),req.user.id)});
};

export const updateWorkspace=async(req,res)=>{
    res.json({success:true,data:await workspaceService.updateWorkspace(parseId(req.params.id),req.user.id,{name:Name(req.body.name)})});
};

export const listMembers=async(req,res)=>{
    res.json({success:true,data:await workspaceService.listMembers(parseId(req.params.id),req.user.id)});
};

export const addMember=async(req,res)=>{
    const email=typeof req.body.email==='string'?req.body.email.trim():'';
    if(!email) throw new ApiError(400,'Email required!');
    const role=req.body.role==undefined?'MEMBER':ROLE(req.body.role);
    res.status(201).json({success:true,data:await workspaceService.addMember(parseId(req.params.id),req.user.id,{email,role})});
};

export const changeMemberRole=async(req,res)=>{
    res.json({success:true,data:await workspaceService.changeRole(parseId(req.params.id),req.user.id,parseId(req.params.userId,'user id'),ROLE(req.body.role))});
};

export const removeMember=async(req,res)=>{
    await workspaceService.removeMember(parseId(req.params.id),req.user.id,parseId(req.params.userId,'user id'));
    res.json({success:true,message:'Member removed.'});
};