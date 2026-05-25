import express from "express";
import path from "path";
import cors from "cors";
import { createServer as createViteServer } from "vite";

interface Task {
  id: number;
  name: string;
  description: string;
  completed: boolean;
}

let tasks: Task[] = [];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Routes
  app.get("/api/tasks", (req, res) => {
    res.json(tasks);
  });

  app.post("/api/tasks", (req, res) => {
    const { name, description } = req.body;

    if (!name || !description) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const newTask: Task = {
      id: Date.now(),
      name: name as string,
      description: description as string,
      completed: false,
    };

    tasks.push(newTask);
    res.status(201).json(newTask);
  });

  app.delete("/api/tasks/:id", (req, res) => {
    const id = parseInt(req.params.id);
    tasks = tasks.filter((task) => task.id !== id);
    res.json({
      message: "Task Deleted",
    });
  });

  app.put("/api/tasks/:id", (req, res) => {
    const id = parseInt(req.params.id);
    tasks = tasks.map((task) => {
      if (task.id === id) {
        return {
          ...task,
          completed: !task.completed,
        };
      }
      return task;
    });
    res.json({
      message: "Task Updated",
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
