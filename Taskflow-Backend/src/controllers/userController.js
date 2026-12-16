import ApiError from '../utils/ApiError.js';
import * as Users from '../models/User.js';
import bcrypt from 'bcrypt';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';

const AVATAR_DIR = path.resolve(process.env.UPLOAD_DIR || 'uploads', 'avatars');
fs.mkdirSync(AVATAR_DIR, { recursive: true });

const ALLOWED = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, AVATAR_DIR),
    filename: (req, file, cb) => cb(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },  
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ALLOWED[ext] !== file.mimetype) return cb(new ApiError(400, 'Please choose a JPG, PNG or WebP image.'));
    cb(null, true);
  },
});

const deleteLocalAvatar = (avatarUrl) => {
  if (!avatarUrl || !avatarUrl.startsWith('/uploads/avatars/')) return Promise.resolve();
  return fs.promises.unlink(path.join(AVATAR_DIR, path.basename(avatarUrl))).catch(() => {});
};

const parseId=(value)=>{
    const id=Number(value);
    if(!Number.isInteger(id)||id<1) throw new ApiError(400,'Invalid user id');
    return id;
};

export const createUser=async(req,res)=>{
    const{name, email,password}=req.body;
    if(!name||!email||!password) throw new ApiError(400,'name, email and password required');
    if(password.length<8) throw new ApiError(400,'Password must be atleast 8 characters!');
    if(await Users.findByEmail(email)) throw new ApiError(409,'User account with this email already exists!');

    const passwordHash=await bcrypt.hash(password,12);
    const user=await Users.create({name,email,passwordHash});
    res.status(201).json({success:true,data:user});
};

export const getUserById=async(req,res)=>{
    const user=await Users.findById(parseId(req.params.id));
    if(!user) throw new ApiError(404,'User not Found!');
    res.json({success:true,data:user});
};

export const getUserByEmail=async(req,res)=>{
    if(!req.query.email) throw new ApiError(400,'Email Required!!!');
    const user=await Users.findByEmail(req.query.email);
    if(!user) throw new ApiError(404,'User not Found!');
    const {password_hash,...safe}=user;
    res.json({success:true,data:safe});
};

export const updateUser=async(req,res)=>{
    const {name,avatarUrl}=req.body;
    if(name==undefined&&avatarUrl==undefined) throw new ApiError(400,'Send name or avatar url!');
    const user=await Users.updateProfile(parseId(req.params.id),{name,avatarUrl});
    if(!user) throw new ApiError(404,'No user found to update!');
    res.json({success:true,data:user});
};

export const setUserStatus=async(req,res)=>{
    const {isActive}=req.body;
    if(typeof isActive!=='boolean') throw new ApiError(400,'isActive must be true or false!');
    const user=await Users.setActive(parseId(req.params.id),isActive);
    if(!user) throw new ApiError(404,'User not found!');
    res.json({success:true,data:user});
};

export const uploadAvatar = (req, res, next) => {
  upload.single('avatar')(req, res, (err) => {
    if (!err) return next();
    if (err instanceof ApiError) return next(err);
    if (err.code === 'LIMIT_FILE_SIZE') return next(new ApiError(413, 'The image is too large. The maximum is 2 MB.'));
    if (err.code === 'LIMIT_UNEXPECTED_FILE') return next(new ApiError(400, 'Send the picture in a form field named "avatar".'));
    if (err.name === 'MulterError') return next(new ApiError(400, err.message));
    next(err);
  });
};

export const updateMe = async (req, res) => {
  const body = req.body || {};
  const uploaded = req.file ? `/uploads/avatars/${req.file.filename}` : null;

  const reject = async (message) => {
    if (uploaded) await deleteLocalAvatar(uploaded);
    throw new ApiError(400, message);
  };

  const name = typeof body.name === 'string' ? body.name.trim() : undefined;
  if (name !== undefined && (name.length < 2 || name.length > 100)) return reject('Name must be 2 to 100 characters.');
  const removeAvatar = body.removeAvatar === 'true';
  if (name === undefined && !uploaded && !removeAvatar) return reject('Send a name or a picture to update.');

  const oldAvatar = req.user.avatarUrl;
  let user = req.user;
  try {
    if (name !== undefined) user = await Users.updateProfile(req.user.id, { name });
    if (uploaded) user = await Users.setAvatar(req.user.id, uploaded);
    else if (removeAvatar) user = await Users.setAvatar(req.user.id, null);
  } catch (err) {
    if (uploaded) await deleteLocalAvatar(uploaded);
    throw err;
  }

  if (uploaded || removeAvatar) await deleteLocalAvatar(oldAvatar);  
  res.json({ success: true, data: user });
};