# AegisMCP

**AegisMCP: A local firewall to stop AI coding agents from executing destructive commands.**

## Installation

```bash
npm install -g aegismcp
```

## Usage

First, login with your API key (get it from your AegisMCP dashboard):
```bash
aegismcp login <YOUR_API_KEY>
```

Start the security proxy:
```bash
aegismcp start
```

Your AI agents can now connect to `http://localhost:8080/message` safely.

## Visuals

When a destructive command like `rm -rf /*` is detected, AegisMCP blocks it immediately and opens an approval screen in your browser:

![AegisMCP Blocked Threat](/assets/blocked.png)
