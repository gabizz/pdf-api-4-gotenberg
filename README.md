# PDF Converter API Proxy

A high-performance Hono-based API proxy for converting Office documents to PDF using Gotenberg. Now featuring a modern web interface.

## Prerequisites

To run this application, you must have **Gotenberg 8** running on your local machine, exposed on port `5556`.

You can set it up quickly using Docker:

```bash
docker pull gotenberg/gotenberg:8
docker run -d -p "127.0.0.1:5556:3000" gotenberg/gotenberg:8
```

## Setup

1.  **Install dependencies**:
    ```bash
    yarn install
    ```

2.  **Configure environment**:
    Create a `.env` file in the root directory (use `.env.example` as a template, if available):
    ```env
    API_KEY=your_secret_key
    GOETEBERG_URL=http://127.0.0.1:5556/forms/libreoffice/convert
    PORT=5555
    ```

## Running the Application

### Development
```bash
yarn start
```
The server will be available at `http://localhost:5555`.

### Production (with PM2)
```bash
pm2 start ecosystem.config.js
```

## Features
- **Modern Web Interface**: Clean, premium UI for simple drag-and-drop conversions.
- **Secure Proxy**: Authenticated access to the conversion service.
- **Office Support**: Converts `.doc`, `.docx`, `.xls`, `.xlsx`, `.odt`, and `.ods` formats.
