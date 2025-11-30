const express = require("express")
const mongoose = require("mongoose")
const app = express()
const userModel = require("./models/userModel")
const userDept = require("./models/department")
const bcrypt = require("bcryptjs")
const {isAuthenticated,checkRole} = require("./middlewares/auth")
const session = require("express-session")


app.set("view engine","ejs")
app.use(express.urlencoded({extented:true}))

app.use(session({
    name: "sid",
    secret : 'secret',
    resave : false,
    saveUninitialized : false,
    cookie :{
        maxAge : 1000 * 60 * 5
    }
}))


mongoose.connect("mongodb://localhost:27017/UAAN_Practice2")
        .then(()=>console.log("MongoDb Connected"))
        .catch((err)=>console.log(err))


app.get("/login",(req,res)=>{
    res.render("login")
})        

app.post("/login",async (req,res)=>{
    console.log(req.body)
    const {email,password} = req.body
    if(!email && !password){
        return res.status(400).json({message:"Email and Password Required"})
    }
    const user = await userModel.findOne({email:email})
    console.log(user);
    
    if(!user){
        return res.status(400).json({message:"Invalid Email Or Password"})
    }

    console.log(user.password);
    console.log(password);
    
    const validUser = await bcrypt.compare(password,user.password)

    if(!validUser){
        return res.status(400).json({message:"Incorret Password"})
    }

    req.session.user = user

    res.redirect("/dashboard")
})

//dashboard route
app.get("/dashboard",isAuthenticated,checkRole("admin"),async (req,res)=>{
    const totalUser = await userModel.countDocuments({role:{$ne:"admin"}})
    console.log(totalUser);
    res.render("dashboard")
})

app.get("/create-department",isAuthenticated,checkRole("admin"),async (req,res)=>{
    res.render("create-department")
})

app.post("/create-department",isAuthenticated,checkRole("admin"),async(req,res)=>{
    const {name,type,dept} = req.body
    if(!name && !type && !dept){
        res.status("404").json({message:"not recieved data from form"})
    }

    const createdDept = await userDept.create({
        name : name,
        type: type,
        dept:dept
    })
    await save()
    res.redirect("/dashboard")
})



app.listen(3309,()=>{
    console.log("Server is running on http://localhost:3309/login");
})