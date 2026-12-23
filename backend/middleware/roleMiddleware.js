const authorizeRoles=(...roles)=>{ // rest parameter alows to to pass mutilple permitted roles
    return(req,res,next)=>{
        if(!roles.includes(req.user.role)){
            return res.status(403).json({
                message: 'You are not authorized to access this resource'
            })
        }
        next();
    }
}
module.exports={authorizeRoles}