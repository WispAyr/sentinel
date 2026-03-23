module.exports = {
  apps: [
    {
      name: 'sentinel',
      script: 'dist/index.js',
      cwd: '/Users/noc/operations/sentinel',
      node_args: '--experimental-fetch',
      autorestart: true,
      max_restarts: 10,
      min_uptime: '10s',
      restart_delay: 5000,
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
