module.exports = {
  apps: [
    {
      name: "snapimg-frontend",
      script: "npm",
      args: "run dev -- -p 3004",
      watch: false,
      env: {
        NODE_ENV: "development",
        PORT: 3004,
      },
    },
    {
      name: "snapimg-backend",
      cwd: "./backend",
      script: "./venv/bin/uvicorn",
      args: "app.main:app --host 0.0.0.0 --port 8000 --reload",
      interpreter: "none",
    },
  ],
};
