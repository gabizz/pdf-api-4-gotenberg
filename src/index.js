const { Hono } = require('hono');
const { serveStatic } = require('@hono/node-server/serve-static');
const axios = require('axios');

const app = new Hono();

const API_KEY = process.env.API_KEY;
const GOETEBERG_URL = process.env.GOETEBERG_URL || 'http://127.0.0.1:5556/forms/libreoffice/convert'; // Correct Gotenberg endpoint for Office documents

// Serve static files from the 'public' directory. This will serve index.html at the root.
app.use('/*', serveStatic({ root: './public' }));

// Public conversion endpoint (no API key required for incoming requests from the public page)
app.post('/convert', async (c) => {
  const apiKeyHeader = c.req.header('x-api-key');
  if (!apiKeyHeader || apiKeyHeader !== API_KEY) {
    console.warn('Unauthorized conversion attempt: Invalid or missing API key.');
    return c.json({ error: 'Unauthorized: Invalid or missing API Key' }, 401);
  }

  try {
    const body = await c.req.parseBody();
    const file = body['file']; // Assuming the field name is 'file'

    if (!file || typeof file === 'string') {
      return c.json({ error: 'No file uploaded or file is not valid' }, 400);
    }

    // Validate file type
    const allowedMimeTypes = [
      'application/msword', // .doc
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
      'application/vnd.ms-excel', // .xls
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.oasis.opendocument.text', // .odt
      'application/vnd.oasis.opendocument.spreadsheet' // .ods
    ];

    if (!allowedMimeTypes.includes(file.type)) {
      return c.json({ error: 'Unsupported file type. Please upload doc, docx, xls, xlsx, odt, or ods files.' }, 400);
    }

    // Hono's file object is a File/Blob, we can use it directly in FormData
    const formData = new FormData();
    formData.append('files', file);

    // Forward to the internal Gotenberg API
    const response = await axios.post(GOETEBERG_URL, formData, {
      headers: {
        'x-api-key': API_KEY // Keep the key in case Gotenberg is behind a proxy
      },
      responseType: 'arraybuffer', // Crucial for handling binary data like PDF
    });

    // Set the content type for the response and send the binary data
    c.header('Content-Type', 'application/pdf');
    return c.body(response.data);

  } catch (error) {
    console.error('Error processing public conversion request:', error);
    if (axios.isAxiosError(error) && error.response) {
      // Attempt to parse error response if it's not binary, otherwise return raw data
      try {
        const errorData = JSON.parse(error.response.data.toString());
        return c.json({ error: 'Conversion service error', details: errorData.message || error.response.statusText }, error.response.status);
      } catch (parseError) {
        return c.body(error.response.data, error.response.status);
      }
    }
    return c.json({ error: 'Internal Server Error', details: error.message }, 500);
  }
});

app.post('/api', async (c) => {
  const apiKeyHeader = c.req.header('x-api-key');
  if (!apiKeyHeader || apiKeyHeader !== API_KEY) {
    console.warn('Unauthorized access attempt: Invalid or missing API key.');
    return c.json({ error: 'Unauthorized: Invalid or missing API Key' }, 401);
  }

  try {
    const body = await c.req.parseBody();
    const file = body['file']; // Assuming the field name is 'file'

    if (!file || typeof file === 'string') {
      return c.json({ error: 'No file uploaded or file is not valid' }, 400);
    }

    const formData = new FormData();
    formData.append('files', file);

    const response = await axios.post(GOETEBERG_URL, formData, {
      responseType: 'arraybuffer', // Crucial for handling binary data like PDF
    });

    // Set the content type for the response and send the binary data
    c.header('Content-Type', 'application/pdf');
    return c.body(response.data);

  } catch (error) {
    console.error('Error processing request:', error);
    // Check if it's an Axios error to provide more specific feedback
    if (axios.isAxiosError(error) && error.response) {
      try {
        const errorData = JSON.parse(error.response.data.toString());
        return c.json({ error: 'Conversion service error', details: errorData.message || error.response.statusText }, error.response.status);
      } catch (parseError) {
        return c.body(error.response.data, error.response.status);
      }
    }
    return c.json({ error: 'Internal Server Error', details: error.message }, 500);
  }
});



module.exports = app; // Export the Hono app for potential serverless deployment or testing