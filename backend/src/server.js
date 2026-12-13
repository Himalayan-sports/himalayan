const app = require('./app');
const { port } = require('./config/env');

app.listen(port, () => {
  console.log(`Club Platform API listening on http://localhost:${port}`);
});
