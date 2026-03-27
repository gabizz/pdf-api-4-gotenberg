module.exports = {
  apps: [
    {
      name: 'pdf-api',
      script: 'src/main.js',
      env: {
        NODE_ENV: 'production',
        API_KEY: 'Sign-Portal-Srl',
        GOETEBERG_URL: 'http://127.0.0.1:5556/forms/libreoffice/convert',
        PORT: 5555
      }
    }
  ]
};
