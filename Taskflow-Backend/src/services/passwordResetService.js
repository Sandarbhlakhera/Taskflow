import crypto from 'crypto';
import * as User from '../models/User.js';
import * as PasswordReset from '../models/PasswordReset.js';
import { sendMail } from '../utils/mailer.js';
import bcrypt from 'bcrypt';
import ApiError from '../utils/ApiError.js';
const sha256=(s)=> crypto.createHash('sha256').update(s).digest('hex');
const LIFETIME_MS=60*60*1000;

export const requestReset=async(email)=>{
    const user=await User.findByEmail(email);
    if(!user||!user.is_active) return;
    
    const token=crypto.randomBytes(32).toString('hex');
    await PasswordReset.create({userId:user.id,tokenHash:sha256(token),expiresAt:new Date(Date.now()+LIFETIME_MS)});
    const link=`${process.env.CLIENT_URL||'http://localhost:5173'}/reset-password?token=${token}`;
    sendMail({ to:user.email,subject:'Reset your Taskflow password!',text:`Hi ${user.name},\n\nUse this link to choose a new password (valid for 1 hour):\n${link}\n\nIf you did not ask for this, you can ignore this email.,`
    }).catch((err)=> console.error('Could not send reset email:',err.message));
};

export const resetPassword=async(token,password)=>{
    const userId=await PasswordReset.consume(sha256(token),await bcrypt.hash(password,12));
    if(!userId) throw new ApiError(400,'This reset link is invalid or has expired. Please request a new one!');
};