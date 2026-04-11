const express = require('express');
const path = require('path');
const { createProxyMiddleware } = require('http-proxy-middleware');
const app = express();
const PORT = process.env.PORT || 3000;

// Parse URL-encoded form bodies and JSON
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Proxy API requests to Flask backend on port 5000
app.use('/api', createProxyMiddleware({
	target: 'http://localhost:5000',
	changeOrigin: true,
	pathRewrite: {
		'^/api': '/api'
	}
}));

// Serve static frontend files from this folder
app.use(express.static(path.join(__dirname)));

// Simple routes to serve pages in the frontend folder
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'login.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'panels/admin/admin.html')));
app.get('/reception', (req, res) => res.sendFile(path.join(__dirname, 'panels/reception/reception.html')));

// Example POST endpoint that retrieves form values
app.post('/submit-form', (req, res) => {
	// req.body will contain parsed form fields (from <form> or fetch/XHR)
	console.log('Received form data:', req.body);
	// Respond with the received values so the client can confirm
	res.json({ status: 'success', data: req.body });
});

const server = app.listen(PORT, () => {
	console.log(`Frontend server running: http://localhost:${PORT}`);
});

server.on('error', (err) => {
	if (err.code === 'EADDRINUSE') {
		console.error(
			`Port ${PORT} is already in use. Set a different port and restart, e.g. "set PORT=3001" then "npm start".`
		);
		process.exit(1);
	}
	throw err;
});
