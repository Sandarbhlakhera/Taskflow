import * as notificationService from '../services/notificationService.js';
import ApiError from '../utils/ApiError.js';
export const listNotifiactions=async(req,res)=>{
    const limit=Math.min(Math.max(Math.floor(Number(req.query.limit))||20,1),100);
    const page=Math.max(Math.floor(Number(req.query.page))||1,1);
    const {items,unreadCount}=await notificationService.listNotifiactions(req.user.id,{limit,offset:(page-1)*limit});
    res.json({success:true,data:items,meta:{page,limit,unreadCount}});
};

export const unreadCount=async(req,res)=>{
    res.json({success:true,data:{unreadCount:await notificationService.getUnreadCount(req.user.id)}});
};

export const markRead=async(req,res)=>{
    const id=Number(req.params.id);
    if(!Number.isInteger(id)||id<1) throw new ApiError(400,'Invalid notification id!');
    await notificationService.markRead(id,req.user.id);
    res.json({success:true,message:'Marked as read.'});
};

export const markAllRead=async(req,res)=>{
    const updated=await notificationService.markAllRead(req.user.id);
    res.json({success:true,data:{updated}});
};