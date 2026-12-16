import ApiError from "../utils/ApiError.js";
import * as commentService from '../services/commentService.js';

const BODY=(v)=>{
    const s=typeof v==='string'?v.trim():'';
    if(s.length<1||s.length>2000) throw new ApiError(400,'A comment must be in 1 to 2000 characters!');
    return s;
};

const parseId=(value,label='id')=>{
    const no=Number(value);
    if(!Number.isInteger(no)||no<1) throw new ApiError(400,`Invalid ${label}!`);
    return no;
};

export const listComments=async(req,res)=>{
    const limit=Math.min(Math.max(Math.floor(Number(req.query.limit))||50,1),100);
    const page=Math.max(Math.floor(Number(req.query.page))||1,1);
    const data=await commentService.listComments(req.task.id,{limit,offset:(page-1)*limit});
    res.json({success:true,data,meta:{page,limit}});
};

export const addComment=async(req,res)=>{
    res.status(201).json({success:true,data:await commentService.addComment(req.task,req.user,BODY(req.body.body))});
};

export const editComment=async(req,res)=>{
    res.json({success:true,data:await commentService.editComment(req.task,req.user,parseId(req.params.commentId,'comment id'),BODY(req.body.body))});
};

export const deleteComment=async(req,res)=>{
    const canModerate=req.projectRole==='MANAGER'||req.workspaceRole==='ADMIN';
    await commentService.deleteComment(req.task,req.user,parseId(req.params.commentId,'comment id'),canModerate);
    res.json({success:true,message:'Comment deleted!'});
};