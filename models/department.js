//department
const mongoose = require("mongoose")
const deptSchema =mongoose.Schema({
    name : {
        type : String,
        required : true,
        unique : true
    },
    type:{
        type : String,
        enum : ["UG","PG","Research"],
        required : true
    },
    address:{
        type:String,
        required: true
    }
})

module.exports = mongoose.model("department",deptSchema)