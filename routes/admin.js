//router implementing

const express = require("express");
const { isAuthenticated, checkRole } = require("../middlewares/auth");
const router = express.Router()
const userModel = require("../models/userModel")
const deptModel = require("../models/department")

router.get("/dashboard",async (req,res)=>{
    const totalUser = await userModel.countDocuments({role:{$ne:"admin"}})
    console.log(totalUser);
    res.render("dashboard");
})

router.get("/departments",async (req,res)=>{

    const data = await deptModel.aggregate([
  {
    $lookup: {
      from: "uaasusers",          // user collection name in lowercase + plural
      localField: "_id",
      foreignField: "department",
      as: "users"
    }
  },
  {
    $project: {
      name: 1,
      type: 1,
      address: 1,
      userCount: { $size: "$users" }
    }
  }
]);
    console.log(data);
    
    res.render("departments",{data})
})




module.exports = router