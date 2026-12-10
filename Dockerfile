# oltc-mcp for an intranet: the MCP server over HTTP, nothing else.
# Build after `npm run pack:cli`:
#   docker build -t oltc-mcp:$(node -p "require('./pack/package.json').version") .
# Offline hand-over: docker save oltc-mcp:<version> | gzip > oltc-mcp-<version>.tar.gz
FROM node:20-alpine
WORKDIR /app
COPY pack/bin/oltc-mcp.js ./oltc-mcp.js
USER node
ENV HOST=0.0.0.0 PORT=8787
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:8787/healthz || exit 1
CMD ["node", "oltc-mcp.js", "--http"]
