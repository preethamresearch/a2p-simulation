const express = require("express");
const path = require("path");
const http = require("http");
const app = express();
const PORT = 4000;
const BACKEND = "http://localhost:3000";

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

// Proxy all /api requests to backend — avoids CORS issues entirely
app.use("/api", (req, res) => {
  const options = {
    hostname: "localhost",
    port: 3000,
    path: "/api" + req.url,
    method: req.method,
    headers: {
      ...req.headers,
      host: "localhost:3000",
    },
  };

  const proxyReq = http.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res, { end: true });
  });

  proxyReq.on("error", (e) => {
    res.status(502).json({ error: "Backend unavailable: " + e.message });
  });

  if (req.method !== "GET" && req.method !== "HEAD") {
    const body = JSON.stringify(req.body);
    proxyReq.setHeader("Content-Type", "application/json");
    proxyReq.setHeader("Content-Length", Buffer.byteLength(body));
    proxyReq.write(body);
  }

  proxyReq.end();
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`\n  A2P Simulation UI: http://localhost:${PORT}`);
  console.log(`  Backend proxy:     /api/* → http://localhost:3000/api/*`);
  console.log(`  Make sure backend is running on port 3000\n`);
});
