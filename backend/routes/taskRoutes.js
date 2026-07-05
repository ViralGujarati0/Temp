const express = require("express");
const router = express.Router();

const taskController = require(
    "../controllers/taskController"
);

router.get(
    "/",
    taskController.getTasks
);

router.post(
    "/",
    taskController.addTask
);

router.put(
    "/:id",
    taskController.editTask
);

router.put(
    "/:id/toggle",
    taskController.toggleTask
);

router.delete(
    "/:id",
    taskController.deleteTask
);

module.exports = router;