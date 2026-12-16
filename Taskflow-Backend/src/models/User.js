import { pool } from "../config/db.js";

const cols='id, name, email,avatar_url AS "avatarUrl",is_active AS "isActive",created_at AS "createdAt"';

export const findByEmail=async(email,db=pool)=>{
    return (await db.query('SELECT * FROM USERS WHERE lower(email)=lower($1)',[email])).rows[0];
};

export const findById=async(id,db=pool)=>{
    return (await db.query(`SELECT ${cols} FROM users WHERE id=$1`,[id])).rows[0];
};

export const create=async({name,email,passwordHash},db=pool)=>{
    return (await db.query(`INSERT INTO users(name,email,password_hash) VALUES($1,lower($2),$3) RETURNING ${cols}`,[name,email,passwordHash])).rows[0];
};

export const updateProfile=async(id,{name,avatarUrl},db=pool)=>{
    return (await db.query(`UPDATE users SET name = COALESCE($2, name), avatar_url = COALESCE($3, avatar_url) WHERE id = $1 RETURNING ${cols}`,[id,name,avatarUrl])).rows[0];
};

export const setActive=async(id,isActive,db=pool)=>{
    return (await db.query(`UPDATE users SET is_active=$2 WHERE id=$1 RETURNING ${cols}`,[id,isActive])).rows[0];
};

export const setAvatar = async (id, avatarUrl, db = pool) =>{
  return (await db.query(`UPDATE users SET avatar_url = $2 WHERE id = $1 RETURNING ${cols}`, [id, avatarUrl])).rows[0];
};
