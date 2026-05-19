# AegisMCP

AegisMCP is a secure proxy for the Model Context Protocol (MCP). It sits between your MCP client and your MCP server, inspecting incoming JSON-RPC POST requests to ensure they do not contain malicious payloads.

## Features
- **Deep Inspection:** Inspects payloads for dangerous strings like `DROP DATABASE`, `rm -rf`, and `TRUNCATE TABLE`.
- **High Performance:** Utilizes the highly optimized `re2` regex engine for guaranteed linear time execution, protecting against Regular Expression Denial of Service (ReDoS) attacks.
- **Easy Proxying:** Transparently forwards safe requests to your target MCP server.

## Installation

```bash
git clone <your-repo-url>
cd devolopermcp
npm install
```

## Usage

Start the proxy server using the following command:

```bash
npm start -- --port 8080 --target-port 3000
```

### Options
- `--port` or `-p`: The port that AegisMCP will listen on (default: `8080`).
- `--target-port` or `-t`: The port of your actual MCP server that AegisMCP will forward safe requests to (default: `3000`).

## How it Works
1. AegisMCP listens for HTTP POST requests (typically containing JSON-RPC payloads).
2. It parses the raw body and checks the content against a compiled `re2` regular expression.
3. If the payload contains `DROP DATABASE`, `rm -rf`, or `TRUNCATE TABLE`, the proxy intercepts the request and responds with an HTTP 403 Forbidden error.
4. If the payload is deemed safe, it is passed through to the target MCP server unchanged.
