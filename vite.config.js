import path from "path";
import { fileURLToPath } from "url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function apiProxy() {
  return {
    target: "http://localhost:3001",
    configure(proxy) {
      proxy.on("proxyReq", (proxyReq, req) => {
        if (req.headers.host) {
          proxyReq.setHeader("x-forwarded-host", req.headers.host);
          proxyReq.setHeader(
            "x-forwarded-proto",
            req.headers["x-forwarded-proto"] || (req.socket?.encrypted ? "https" : "http")
          );
        }
      });
    },
  };
}

export default defineConfig({
  logLevel: "error",
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    // Listen on 127.0.0.1 as well as ::1 (required for cloudflared / npm run share)
    host: true,
    // Allow Cloudflare/ngrok tunnel hostnames (npm run share)
    allowedHosts: true,
    proxy: {
      "/api": apiProxy(),
    },
  },
  preview: {
    proxy: {
      "/api": apiProxy(),
    },
  },
});
