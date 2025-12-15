const express = require("express");
const mongoose = require("mongoose");
const User = require("./userModels");
const bodyparser = require("body-parser");
const bcrypt = require("bcrypt");
const jwt = require('jsonwebtoken');

const port = 3000;
const app = express();

app.use(express.json());
app.use(bodyparser.urlencoded({ extended: true }));

mongoose.connect("mongodb+srv://dalipsingh34_db_user:sughDjkQt8Z5QxOL@cluster0.wvvrysb.mongodb.net/?appName=Cluster0")
    .then(() => {
        console.log("Database connected");
    })
    .catch((error) => {
        console.log(error);
    })

const secretKey = "myPersonalData123";

app.post("/signup", async (req, res) => {
    const name = req.body.name;
    const email = req.body.email;
    const password = req.body.password;
    const hash = await bcrypt.hash(password, 10);
    await User.insertOne({ name, email, password: hash });
    res.send({
        message: "User data saved"
    });
})

app.post("/login", async (req, res) => {
    const email = req.body.email;
    const password = req.body.password;
    const user = await User.findOne({ email });
    if (!user) {
        res.json({
            message: "Invalid user"
        })
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
        res.json({
            message: "Password not match"
        })
    }
    const token = jwt.sign({ id: user._id }, secretKey);
    res.json({
        message: "Login successful", token
    })

})

function auth(req, res, next) {
    const token = req.headers.token;
    if (!token) {
        res.json({
            message: "Token not found"
        })
    }
    const data = jwt.verify(token, secretKey);
    req.userId = data.id;
    next();
}

app.get("/profile", auth, async (req, res) => {
    const user = await User.findById(req.userId);
    res.json(user);
})


app.listen(port, () => {
    console.log("Server is running");
})