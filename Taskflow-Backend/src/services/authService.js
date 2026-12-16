import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import * as Workspace from '../models/Workspace.js';
import * as User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { pool } from '../config/db.js';
import * as WorkspaceMember from '../models/WorkspaceMember.js';
const signToken=(userId)=>{
   return jwt.sign({sub:userId},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||'1d'});
}

const buildSession=async(user)=>({
    token:signToken(user.id),user,workspaces:await Workspace.listForUser(user.id),
});

export const register=async({name,email,password,workspaceName})=>{
    if(await User.findByEmail(email)) throw new ApiError(409,'An account with this email already exists!');
    const passwordHash=await bcrypt.hash(password,12);
    const client=await pool.connect();
    try{
        await client.query('BEGIN');
        const user=await User.create({name,email,passwordHash},client);
        const workspace=await Workspace.create({name:workspaceName,createdBy:user.id},client);
        await WorkspaceMember.add({workspaceId:workspace.id,userId:user.id,role:'ADMIN'},client);
        await client.query('COMMIT');
        return buildSession(user);
    }catch(err){
        await client.query('ROLLBACK');
        if(err.code==='23505') throw new ApiError(409,'An account with this email already exists!');
        throw err;
    }finally{
        client.release();
    }
};

export const login=async({email,password})=>{
    const row=await User.findByEmail(email);
    const valid=row&&row.is_active&&(await bcrypt.compare(password,row.password_hash));
    if(!valid) throw new ApiError(401,'Email or paasword is incorrect!!!');
    const user=await User.findById(row.id);
    return buildSession(user);
};

export const getMe=async(userId)=>{
    const user=await User.findById(userId);
    if(!user||!user.isActive) throw new ApiError(401,'This account is not active!');
    return {user,workspaces:await Workspace.listForUser(userId)};
};