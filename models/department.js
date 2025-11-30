//department
const mongoose = require("mongoose")
const deptModel =mongoose.Schema({
    name : {
        type : String,
        required : true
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

module.exports = deptModel