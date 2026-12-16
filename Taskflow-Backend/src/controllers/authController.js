import ApiError from "../utils/ApiError.js";
import * as authService from '../services/authService.js';
import * as passwordResetService from '../services/passwordResetService.js';

const EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const text=(v)=> (typeof v==='string'?v.trim():'');

export const register=async(req,res)=>{
    const name=text(req.body.name);
    const email=text(req.body.email);
    const workspaceName=text(req.body.workspaceName);
    const {password}=req.body;

    if(name.length<2) throw new ApiError(400,'Name must be atleast 2 characters!');
    if(!EMAIL.test(email)) throw new ApiError(400,'Enter a valid email!');
    if(typeof password!=='string'||password.length<8) throw new ApiError(400,'Password must be atleast 8 characters!');
    if(password.length>72) throw new ApiError(400,'Password must be 72 characters or fewer!');
    if(workspaceName.length<2) throw new ApiError(400,'Workspace name must be atleast 2 characters!');
    
    const data=await authService.register({name,email,password,workspaceName});
    res.status(201).json({success:true,data});
};

export const login=async(req,res)=>{
    const email=text(req.body.email);
    const {password}=req.body;
    if(!email||typeof password!=='string'||!password) throw new ApiError(400,'Email and password is required!');
    const data=await authService.login({email,password});
    res.json({success:true,data});
};

export const me=async(req,res)=>{
    const data=await authService.getMe(req.user.id);
    res.json({success:true,data});
};

export const logout=async(req,res)=>{
    res.json({success:true,message:'Logged out.'});
};

export const forgotPassword = async (req, res) => {
  const email = text(req.body.email);
  if (!EMAIL.test(email)) throw new ApiError(400, 'Enter a valid email address.');
  await passwordResetService.requestReset(email);
  res.json({ success: true, message: 'If an account with that email exists, a reset link has been sent.' });   // same answer either way
};

export const resetPassword = async (req, res) => {
  const { token, password } = req.body;
  if (typeof token !== 'string' || !token) throw new ApiError(400, 'The reset link is missing its token.');
  if (typeof password !== 'string' || password.length < 8) throw new ApiError(400, 'Password must be at least 8 characters.');
  if (password.length > 72) throw new ApiError(400, 'Password must be 72 characters or fewer.');
  await passwordResetService.resetPassword(token, password);
  res.json({ success: true, message: 'Your password has been changed. You can log in now.' });
};