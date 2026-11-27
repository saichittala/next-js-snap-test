module.exports = {
  apps: [
    {
      name: "snapimg-frontend",
      script: "npm",
      args: "run dev",
      watch: false,
      env: {
        NODE_ENV: "development",
        PORT: 3000,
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
