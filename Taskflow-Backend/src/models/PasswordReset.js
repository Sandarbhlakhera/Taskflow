import { pool } from "../config/db.js";

export const create=async({userId,tokenHash,expiresAt},db=pool)=>{
    await db.query('DELETE FROM password_resets WHERE user_id=$1 AND used_at IS NULL',[userId]);
    await db.query('INSERT INTO password_resets(user_id,token_hash,expires_at) VALUES($1,$2,$3)',[userId,tokenHash,expiresAt]);
};

export const consume=async(tokenHash,passwordHash,db=pool)=>{
    return (await db.query(`WITH t AS (UPDATE password_resets SET used_at=now() WHERE token_hash=$1 AND used_at IS NULL AND expires_at>now() RETURNING user_id) 
        UPDATE users SET password_hash=$2 FROM t WHERE user_id=t.user_id AND users.is_active RETURNING users.id`,[tokenHash,passwordHash])).rows[0]?.id;
};