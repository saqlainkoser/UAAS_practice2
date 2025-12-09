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

router.get("/departments", async (req, res) => {
    const search = req.query.search || "";
    const type = req.query.type || "all";

    const matchStage = {};

    // Search by name
    if (search.trim() !== "") {
        matchStage.name = { $regex: search, $options: "i" }; // case-insensitive
    }

    // Filter by type
    if (type !== "all") {
        matchStage.type = type;
    }

    const data = await deptModel.aggregate([
        { $match: matchStage },

        {
            $lookup: {
                from: "uaasusers",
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

    res.render("departments", { data, search, type });
});



// ⭐ POST UPDATE DEPARTMENT
router.post("/edit-department/:id", isAuthenticated, checkRole("admin"), async (req, res) => {
    const { id } = req.params;
    const { name, type, address } = req.body;
    await deptModel.findByIdAndUpdate(id, { name, type, address });
    req.flash("success", "Department updated successfully");
    res.redirect("/admin/departments");
});


// ⭐ DELETE ROUTE
router.get("/delete-department/:id", isAuthenticated, checkRole("admin"), async (req, res) => {
    const { id } = req.params;
    await deptModel.findByIdAndDelete(id);
    req.flash("success", "Department deleted successfully");
    res.redirect("/admin/departments");
});


module.exports = router