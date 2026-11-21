const express = require("express");
const mongoose = require("mongoose");

const Message = require("./models/message");
const User = require("./models/user");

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

        res.redirect(
            "/login?message=Registration successful! Please log in."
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
app.get("/dashboard", (req, res) => {

    if (!req.session.user) {

        return res.redirect(
            "/login?message=Please login to access your dashboard."
        );

    }

    res.render(
        "dashboard",
        {
            username:
                req.session.user.username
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