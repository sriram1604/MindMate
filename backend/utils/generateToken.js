import jwt from 'jsonwebtoken';

const generateToken = (userId,role , res) => {
    const token = jwt.sign({userId,role} , process.env.SECRETPASS, {
        expiresIn : "15d"
    });

    if(role !== "admin"){
        res.cookie("jwtforstuds" , token , {
        maxAge : 15 * 24 * 60 * 60 * 1000,
        httpOnly : true,
        sameSite : "strict",
        secure : false
        })
    }else{
        res.cookie("jwtforadmin" , token , {
        maxAge : 15 * 24 * 60 * 60 * 1000,
        httpOnly : true,
        sameSite : "strict",
        secure : false
    })
    }
}

export default generateToken;