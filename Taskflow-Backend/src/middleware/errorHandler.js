export const notFound=(req,res,next)=>{
  const error=new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode=404;
  next(error);
};

export const errorHandler=(err,req,res,next)=>{
  const statusCode=err.statusCode||500;
  const message=err.message||"Internal Server Error";
  res.status(statusCode).json({
    success:false,
    message
  });
};