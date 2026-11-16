const express = require("express");
const mongoose = require("mongoose");
const Message = require("./models/message");

const app = express();
const PORT = 3000;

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

app.set("view engine", "ejs");

app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

app.get("/", (req, res) => {
    res.render("index");
});

app.get("/project", (req, res) => {
    res.render("project");
});

app.get("/mobile", (req, res) => {
    res.render("mobile");
});

app.get("/contact", (req, res) => {
    res.render("contact");
});

app.get("/homework", (req, res) => {
    res.render("homework");
});

app.post("/contact", async (req, res) => {

    try {

        const {
            name,
            email,
            subject,
            message
        } = req.body;

        const newMessage = new Message({

            name,
            email,
            subject,
            message

        });

        await newMessage.save();

        console.log(
            "✅ New message saved to database"
        );

        res.render("thanks", {

            name,
            email,
            subject,
            message

        });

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

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});