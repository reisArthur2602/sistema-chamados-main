module.exports = {
    apps: [
        {
            name: 'nexus',
            script: '.next/standalone/server.js',
            args: 'start',
            cwd: './',
            instances: 1,
            exec_mode: 'fork',
            env: {
                NODE_ENV: 'production',
                PORT: 5050,
            },
        },
    ],
};
