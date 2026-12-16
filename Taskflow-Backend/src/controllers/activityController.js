import ApiError from "../utils/ApiError.js";
import * as TaskActivity from '../models/TaskActivity.js';

const optionalId=(v,label)=>{
    if(v===undefined||v==='') return null;
    const n=Number(v);
    if(!Number.isInteger(n)||n<1) throw new ApiError(400,`Invalid ${label}!`);
    return n;
};

// export const workspaceActivity=async(req,res)=>{
//   const limit = Math.min(Math.max(Math.floor(Number(req.query.limit)) || 20, 1), 100);
//   const page = Math.max(Math.floor(Number(req.query.page)) || 1, 1);
//   const data = await TaskActivity.listForWorkspace{
//     workspaceId: req.workspaceId,
//     userId: req.user.id,
//     isAdmin: req.workspaceRole === 'ADMIN',
//     projectId: optionalId(req.query.projectId, 'projectId'),
//     taskId: optionalId(req.query.taskId, 'taskId'),
//     limit,
//     offset: (page - 1) * limit,
//   };

//   res.json({ success: true, data, meta: { page, limit } });
// };

export const workspaceActivity = async (req, res) => {
  const limit = Math.min(Math.max(Math.floor(Number(req.query.limit)) || 20, 1), 100);
  const page = Math.max(Math.floor(Number(req.query.page)) || 1, 1);
  const filters = {
    workspaceId: req.workspaceId,
    userId: req.user.id,
    isAdmin: req.workspaceRole === 'ADMIN',
    projectId: optionalId(req.query.projectId, 'projectId'),
    taskId: optionalId(req.query.taskId, 'taskId'),
  };
  const [data, total] = await Promise.all([
    TaskActivity.listForWorkspace({ ...filters, limit, offset: (page - 1) * limit }),
    TaskActivity.countForWorkspace(filters),
  ]);
  res.json({ success: true, data, meta: { page, limit, total } });
};