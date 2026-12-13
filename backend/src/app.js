const express = require('express');
const cors = require('cors');
const { corsOrigin } = require('./config/env');
const { attachUser } = require('./middleware/auth.middleware');
const { notFoundHandler, errorHandler } = require('./middleware/error.middleware');
const routes = require('./routes');

const app = express();

app.use(cors({ origin: corsOrigin }));
app.use(express.json());
app.use(attachUser);

app.use('/api', routes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
