const express = require("express");
const mongoose = require("mongoose");

const Message = require("./models/message");
const User = require("./models/user");

const Application = require("./models/application");

const session = require("express-session");
const bcrypt = require("bcryptjs");

const app = express();
const PORT = 3000;

// MongoDB Connection
mongoose.connect(
    "mongodb+srv://martinadmin:N3Gjd272vgWEYeLR@cluster0.wwchigg.mongodb.net/contactFormDB?retryWrites=true&w=majority"
)
.then(() => {

    console.log("✅ Connected to MongoDB");

})
.catch((err) => {

    console.log(
        "❌ Database connection error:",
        err
    );

});

// View Engine
app.set("view engine", "ejs");

// Session Setup
app.use(
    session({
        secret: "supersecretkey",
        resave: false,
        saveUninitialized: false
    })
);

// Middleware
app.use(express.urlencoded({ extended: true }));

app.use(express.static("public"));

app.use((req, res, next) => {

    res.locals.user = req.session.user;

    next();

});

//
// PAGE ROUTES
//
app.get("/", (req, res) => {

    res.render("index", {
        message: req.query.message || ""
    });

});

app.get("/project", (req, res) => {

    res.render("project", {
        message: req.query.message || ""
    });

});

app.get("/mobile", (req, res) => {

    res.render("mobile", {
        message: req.query.message || ""
    });

});

app.get("/contact", (req, res) => {

    res.render("contact", {
        message: req.query.message || ""
    });

});

app.get("/homework", (req, res) => {

    res.render("homework", {
        message: req.query.message || ""
    });

});

//
// AUTH ROUTES
//
app.get("/register", (req, res) => {

    res.render("register", {
        message: req.query.message || ""
    });

});

app.get("/login", (req, res) => {

    res.render("login", {
        message: req.query.message || ""
    });

});

//
// REGISTER USER
//
app.post("/register", async (req, res) => {

    try {

        const {
            username,
            password
        } = req.body;

        const existingUser =
            await User.findOne({
                username
            });

        if (existingUser) {

            return res.redirect(
                "/register?message=Username already exists."
            );

        }

        const hashedPassword =
            await bcrypt.hash(
                password,
                10
            );

        const newUser =
            new User({

                username,
                password: hashedPassword

            });

        await newUser.save();

        console.log(
            "✅ New user registered:",
            username
        );

        res.render(
            "register-success",
            {
                username
            }
        );

    }
    catch (error) {

        console.error(
            "❌ Registration error:",
            error
        );

        res.redirect(
            "/register?message=Registration failed."
        );

    }

});

//
// LOGIN USER
//
app.post("/login", async (req, res) => {

    try {

        const {
            username,
            password
        } = req.body;

        const user =
            await User.findOne({
                username
            });

        if (!user) {

            return res.redirect(
                "/login?message=User not found."
            );

        }

        const validPassword =
            await bcrypt.compare(
                password,
                user.password
            );

        if (!validPassword) {

            return res.redirect(
                "/login?message=Incorrect password."
            );

        }

        req.session.user = {

            id: user._id,
            username: user.username

        };

        res.redirect(
            `/?message=Welcome back, ${username}!`
        );

    }
    catch (error) {

        console.error(
            "❌ Login error:",
            error
        );

        res.redirect(
            "/login?message=Login failed."
        );

    }

});

//
// DASHBOARD
//
app.get(
"/dashboard",

async (req, res) => {

    if (!req.session.user) {

        return res.redirect(
            "/login?message=Please login to access your dashboard."
        );

    }

    const totalApplications =
        await Application.countDocuments({

            userId:
                req.session.user.id

        });
    const applied =
        await Application.countDocuments({

            userId:
                req.session.user.id,

            status:
                "Applied"

        });    

    const interviewing =
        await Application.countDocuments({

            userId:
                req.session.user.id,

            status:
                "Interviewing"

        });

    const offers =
        await Application.countDocuments({

            userId:
                req.session.user.id,

            status:
                "Offer"

        });

    const rejected =
        await Application.countDocuments({

            userId:
                req.session.user.id,

            status:
                "Rejected"

        });
        const interviews =
        await Application.find({

            userId:
                req.session.user.id,

            interviewDate: {
                $ne: null
        }

        });

        const recentApplications =
        await Application.find({

            userId:
                req.session.user.id

        })
        .sort({
            dateApplied: -1
        })

        .limit(5);  

          

    res.render(
        "dashboard",
        {

        username:
        req.session.user.username,

        totalApplications,

        applied,

        interviewing,

        offers,

        rejected,

        interviews,

        recentApplications

        }

    );

    });
//
// LOGOUT
//
app.get("/logout", (req, res) => {

    req.session.destroy(() => {

        res.redirect(
            "/?message=You have been successfully logged out."
        );

    });

});

//
// ADD APPLICATION PAGE
//
app.get("/add-application", (req, res) => {

    if (!req.session.user) {

        return res.redirect(
            "/login?message=Please login first."
        );

    }

    res.render("add-application");

});

//
// SAVE APPLICATION
//
app.post("/add-application", async (req, res) => {

    try {

        const newApplication =
            new Application({

                userId: req.session.user.id,

                company: req.body.company,

                title: req.body.title,

                location: req.body.location,

                dateApplied: req.body.dateApplied,

                status: req.body.status,

                salary: req.body.salary,

                interviewDate:
                    req.body.interviewDate,

                jobUrl:
                    req.body.jobUrl,

                notes:
                    req.body.notes

            });

        await newApplication.save();

        res.redirect("/dashboard");

    }
    catch (error) {

        console.error(error);

        res.send(
            "Unable to save application."
        );

    }

});


//
// VIEW APPLICATIONS
//
app.get("/applications", async (req, res) => {

    if (!req.session.user) {

        return res.redirect("/login");

    }

    const applications =
        await Application.find({

            userId:
                req.session.user.id

        });

    res.render(
        "applications",
        {
            applications
        }
    );

});


//
// EDIT APPLICATION PAGE
//
app.get(
"/edit/:id",

async (req,res)=>{

    if(!req.session.user){

        return res.redirect("/login");

    }

    const application =
        await Application.findById(
            req.params.id
        );

    res.render(

        "edit-application",

        {
            application
        }

    );

});

//
// UPDATE APPLICATION
//
app.post(
"/edit/:id",

async (req,res)=>{

    if(!req.session.user){

        return res.redirect("/login");

    }

    await Application.findByIdAndUpdate(

        req.params.id,

        {

            company:
                req.body.company,

            title:
                req.body.title,

            location:
                req.body.location,

            status:
                req.body.status,

            salary:
                req.body.salary,

            notes:
                req.body.notes

        }

    );

    res.redirect(
        "/applications"
    );

});

//
// DELETE APPLICATION
//
app.get(
"/delete/:id",

async (req,res)=>{

    if(!req.session.user){

        return res.redirect("/login");

    }

    await Application.findByIdAndDelete(

        req.params.id

    );

    res.redirect(
        "/applications"
    );

});

//
// SEARCH APPLICATIONS
//
app.get(
"/search",

async (req,res)=>{

    if(!req.session.user){

        return res.redirect("/login");

    }

    const search =
        req.query.q;

    const applications =
        await Application.find({

            userId:
                req.session.user.id,

            company:{
                $regex: search,
                $options:"i"
            }

        });

    res.render(

        "applications",

        {
            applications
        }

    );

});

//
// CONTACT FORM
//
app.post("/contact", async (req, res) => {

    try {

        const {
            name,
            email,
            subject,
            message
        } = req.body;

        const newMessage =
            new Message({

                name,
                email,
                subject,
                message

            });

        await newMessage.save();

        console.log(
            "✅ New message saved to database"
        );

        res.render(
            "thanks",
            {
                name,
                email,
                subject,
                message
            }
        );

    }
    catch (error) {

        console.error(
            "❌ Error saving message:",
            error
        );

        res.status(500).send(
            "Error saving your message."
        );

    }

});

//
// START SERVER
//
app.listen(PORT, () => {

    console.log(
        `Server running at http://localhost:${PORT}`
    );

});