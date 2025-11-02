// store to plugins/authplugin.js

'use strict';

const https = require('https');
const http = require('http');

const username = 'user';
const password = 'secret';

module.exports.title = 'Example Authentication';
module.exports.init = (app, done) => {
    // Listen for AUTH command
    app.addHook('smtp:auth', (auth, session, next) => {
        if (!app.config.interfaces.includes(session.interface)) {
            // not an interface we care about
            return next();
        }

        // Check if API authentication is configured
        if (process.env.LOGIN_API && process.env.LOGIN_METHOD) {
            // Use API for authentication
            const apiUrl = new URL(process.env.LOGIN_API);
            const method = process.env.LOGIN_METHOD || 'POST';
            const protocol = apiUrl.protocol === 'https:' ? https : http;

            const postData = JSON.stringify({
                username: auth.username,
                password: auth.password
            });

            const requestOptions = {
                hostname: apiUrl.hostname,
                port: apiUrl.port || (apiUrl.protocol === 'https:' ? 443 : 80),
                path: apiUrl.pathname,
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(postData)
                }
            };

            const req = protocol.request(requestOptions, (res) => {
                let data = '';

                res.on('data', (chunk) => {
                    data += chunk;
                });

                res.on('end', () => {
                    try {
                        const response = JSON.parse(data);
                        if (response.success) {
                            // Authentication successful
                            app.logger.info('API authentication successful for user: ' + auth.username);
                            next();
                        } else {
                            // Authentication failed
                            app.logger.info('API authentication failed for user: ' + auth.username);
                            let err = new Error('Authentication failed');
                            err.responseCode = 535;
                            next(err);
                        }
                    } catch (error) {
                        app.logger.error('API response parse error: ' + error.message);
                        let err = new Error('Authentication service error');
                        err.responseCode = 454;
                        next(err);
                    }
                });
            });

            req.on('error', (error) => {
                // API call failed
                app.logger.error('API authentication error: ' + error.message);
                let err = new Error('Authentication service unavailable');
                err.responseCode = 454;
                next(err);
            });

            req.write(postData);
            req.end();
        } else {
            // Fallback to local authentication (currently disabled)
            if (auth.username !== username || auth.password !== password) {
                // authentication failed
                let err = new Error('Authentication failed');
                err.responseCode = 535;
                return next(err);
            }

            // consider the authentication as succeeded as we did not get an error
            next();
        }
    });

    done();
};
