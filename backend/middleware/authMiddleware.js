const jwt=require('jsonwebtoken');

const protect= (req,res,next)=>{
    try{
        let token;

        //get token from authorization header
        if(
            req.headers.authorization &&
            req.headers.authorization.startsWith('Bearer ')
        ) {
            token = req.headers.authorization.split(' ')[1]
        }

        if(!token){
            return res.status(401).json({
                message: 'Not authorized, token missing'
            })
        }

        //verify token
        const decoded=jwt.verify(
            token, 
            process.env.JWT_SECRET
        );
        req.user=decoded // stores the logged in user information
        next()
    } catch(error){
        return res.status(401).json({
            message:'Not authorized, invalid or expired token'
        })
    }
}




module.exports={protect}