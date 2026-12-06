const mongoose = require("mongoose");

const applicationSchema =
new mongoose.Schema({

    userId: {
        type: String,
        required: true
    },

    company: String,

    title: String,

    location: String,

    dateApplied: Date,

    status: String,

    salary: String,

    interviewDate: Date,

    jobUrl: String,

    notes: String

});

module.exports =
mongoose.model(
    "Application",
    applicationSchema
);