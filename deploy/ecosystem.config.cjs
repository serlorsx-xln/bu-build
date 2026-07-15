/** PM2 process config — copy to /opt/bubuild and run: pm2 start deploy/ecosystem.config.cjs */
module.exports = {
  apps: [
    {
      name: "bubuild",
      cwd: "/opt/bubuild",
      script: "pnpm",
      args: "start",
      interpreter: "none",
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
        PORT: "3000",
      },
      max_memory_restart: "800M",
      error_file: "/var/log/bubuild/error.log",
      out_file: "/var/log/bubuild/out.log",
      merge_logs: true,
      time: true,
    },
  ],
};
