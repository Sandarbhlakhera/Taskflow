import * as Notification from '../models/Notifications.js';
import ApiError from '../utils/ApiError.js';
export async function notifyUsers(db,userIds,actorId,{type,message,taskId=null}){
    for(const userId of new Set(userIds.filter(Boolean))){
        if(userId!==actorId) await Notification.create({userId,type,message,taskId},db);
    }
}

export const listNotifiactions=async(userId,paging)=>({
    items:await Notification.listForUser(userId,paging),
    unreadCount:await Notification.countUnread(userId),
});

export const getUnreadCount=(userId)=> Notification.countUnread(userId);

export const markRead=async(id,userId)=>{
    if(!(await Notification.markRead(id,userId))) throw new ApiError(404,'Notifications not found!');
};

export const markAllRead=(userId)=> Notification.markAllRead(userId);