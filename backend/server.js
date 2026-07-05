const express = require("express");
const cors = require("cors");
const session = require("express-session");

const authRoutes = require(
    "./routes/authRoutes"
);

const taskRoutes = require(
    "./routes/taskRoutes"
);

const app = express();
app.use(express.json());

app.use(
    cors({
        origin: "http://127.0.0.1:5500",
        credentials: true
    })
);

app.use(
    session({
        secret: "task-tracker-secret",
        resave: false,
        saveUninitialized: false,
        cookie: {
            maxAge: 24 * 60 * 60 * 1000
        },
    })
);

app.use(
    "/api/auth",
    authRoutes
);

app.use(
    "/api/tasks",   
    taskRoutes
);

app.listen(3000, () => {
    console.log(
        "Server running on port 3000"
    );
});