const express = require("express")
const mongoose = require("mongoose")
const app = express()
const userModel = require("./models/userModel")
const userDept = require("./models/department")
const bcrypt = require("bcryptjs")
const {isAuthenticated,checkRole} = require("./middlewares/auth")
const session = require("express-session")
const deptModel = require("./models/department")
const adminRoutes = require("./routes/admin")





// for flash message 
const flash = require("connect-flash")

app.set("view engine","ejs")
app.use(express.urlencoded({extented:true}))


app.use(session({
    name: "sid",
    secret : 'secret',
    resave : false,
    saveUninitialized : false,
    cookie :{
        maxAge : 1000 * 60 * 10
    }
}))

app.use(flash())

app.use((req,res,next)=>{
    res.locals.success = req.flash("success")
    res.locals.error = req.flash("error")
    next()
})

app.use("/admin",adminRoutes)



mongoose.connect("mongodb://localhost:27017/UAAN_Practice2")
        .then(()=>{
            console.log("MongoDb Connected")
        })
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
    
    if(!user){
        return res.status(400).json({message:"Invalid Email Or Password"})
    }
    
    const validUser = await bcrypt.compare(password,user.password)

    if(!validUser){
        return res.status(400).json({message:"Incorret Password"})
    }

    req.session.user = user    
    res.redirect("/admin/dashboard")
})

//dashboard route


app.get("/create-department",isAuthenticated,checkRole("admin"),async (req,res)=>{
    res.render("create-department")
})

app.post("/create-department",isAuthenticated,checkRole("admin"),async(req,res)=>{
    const {name,type,address} = req.body
    console.log(name);
    console.log(type);
    console.log(address);
    if(!name && !type && !dept){
        res.status("404").json({message:"not recieved data from form"})
    }

    const createdDept = await deptModel.create({
        name : name,
        type: type,
        address:address
    })
    await createdDept.save()
    req.flash("success",`Department Created - ${createdDept.name}`)
    res.redirect("/admin/dashboard")
})





app.listen(3309,()=>{
    console.log("Server is running on http://localhost:3309/login");
})