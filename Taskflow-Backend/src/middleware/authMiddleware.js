import jwt from 'jsonwebtoken';
import ApiError from '../utils/ApiError.js';
import * as User from '../models/User.js';
export const authMiddleware=async(req,res,next)=>{
    const header=req.headers.authorization||'';
    if(!header.startsWith('Bearer ')) throw new ApiError(401,'Please log in!');
    const token=header.slice(7);

    let payload;
    try{
        payload=jwt.verify(token,process.env.JWT_SECRET);
    }catch(err){
        throw new ApiError(401,err.name==='TokenExpiredError'?'Your session has expired. Please log in again!':'Invaild token. Please log in again!');
    }

    const user=await User.findById(payload.sub);
    if(!user||!user.isActive) throw new ApiError(401,'This account is not active!');
    req.user=user;
    next();
};
export default authMiddleware;