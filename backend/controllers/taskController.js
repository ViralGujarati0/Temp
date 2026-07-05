const { users } = require("../data/store");

let nextTaskId = 1;

exports.getTasks = (req, res) => {
    const username = req.session.username;
    if (!username) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized"
        });
    }
    const user = users.get(username);
    const search = req.query.search || "";
    if (!user) {
        return res.status(404).json([]);
    }
    const filteredTasks =
    user.tasks.filter(task =>
        task.name
            .toLowerCase()
            .includes(
                search.toLowerCase()
            )
    );
    res.json(filteredTasks);
};

exports.addTask = (req, res) => {
    const { name } = req.body;
    const username = req.session.username;
    if (!username) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized"
        });
    }
    if (!name || name.trim() === "") {
        return res.status(400).json({
            success:false,
            message:"Task required"
        });
    }
    const user = users.get(username);
    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }
    const task = {
        id: nextTaskId++,
        name,
        completed: false
    };
    user.tasks.push(task);
    res.json(task);
};

exports.deleteTask = (req, res) => {
    const id = Number(req.params.id);
    const username = req.session.username;
    if (!username) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized"
        });
    }
    const user = users.get(username);
    if (!user) {
        return res.status(404).json({
            success: false
        });
    }
    user.tasks = user.tasks.filter(
        task => task.id !== id
    );
    res.json({
        success: true
    });
};

exports.toggleTask = (req, res) => {
    const id = Number(req.params.id);
    const username = req.session.username;
    if (!username) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized"
        });
    }
    const user = users.get(username);
    if (!user) {
        return res.status(404).json({
            success: false
        });
    }
    const task = user.tasks.find(
        t => t.id === id
    );
    if (task) {
        task.completed = !task.completed;
    
        return res.json(task);
    }
    res.status(404).json({
        message: "Task not found"
    });
};

exports.editTask = (req, res) => {
    const id = Number(req.params.id);
    const { name } = req.body;
    if (!name || name.trim() === "") {
        return res.status(400).json({
            success:false,
            message:"Task required"
        });
    }
    const username = req.session.username;
    if (!username) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized"
        });
    }
    const user = users.get(username);
    if (!user) {
        return res.status(404).json({
            success: false
        });
    }
    const task = user.tasks.find(
        t => t.id === id
    );
    if (task) {
        task.name = name.trim();
        return res.json({
            success: true,
            task
        });
    }
    res.status(404).json({
        success: false
    });
};