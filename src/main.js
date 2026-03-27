require('dotenv').config();
const { serve } = require('@hono/node-server');
const app = require('./index'); // Import your Hono app

const port = process.env.PORT || 5555;
serve({
  fetch: app.fetch,
  port: port,
}, () => {
  console.log(`Server is running on port ${port}`);
});