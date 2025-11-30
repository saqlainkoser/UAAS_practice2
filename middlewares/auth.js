const isAuthenticated = (req,res,next) =>{
    if(req.session && req.session.user){
        return next()
    }
    res.redirect("/login")
}

const checkRole = (role) =>{
    return (req,res,next)=>{
        if(req.session.user && req.session.user.role == role){
            next()
        }else{
            res.status(403).json({message:"YDHA"})
        }
    }
}


module.exports = {isAuthenticated,checkRole}