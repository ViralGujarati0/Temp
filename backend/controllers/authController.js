const { users } = require("../data/store");

exports.register = (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({
            success:false,
            message:"Username and password required"
        });
    }
    if (username.length > 20) {
        return res.status(400).json({
            success: false,
            message: "Username cannot exceed 20 characters"
        });
    }
    const exists = users.has(username);
    if (exists) {
        return res.status(400).json({
            success: false,
            message: "Username already exists"
        });
    }
    users.set(username, {password,tasks: []});
    res.json({
        success: true,
        message: "Registration successful"
    });
};

exports.login = (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({
            success: false,
            message: "Username and password required"
        });
    }
    if (username.length > 20) {
        return res.status(400).json({
            success: false,
            message: "Username cannot exceed 20 characters"
        });
    }
    const user = users.get(username);
    if (!user || user.password !== password) {
        return res.status(401).json({
            success: false,
            message: "Invalid credentials"
        });
    }
    req.session.username = username;
    req.session.save(err => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Session save failed"
            });
        }
        res.json({
            success: true
        });
    });
};

exports.logout = (req, res) => {
    req.session.destroy(() => {
        res.json({
            success: true
        });
    });
};

exports.me = (req, res) => {
    if (!req.session.username) {
        return res.status(401).json({
            success: false
        });
    }
    res.json({
        success: true,
        username: req.session.username
    });
};