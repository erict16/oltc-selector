# oltc-mcp for an intranet: the MCP server over HTTP, nothing else.
# Built by .github/workflows/release.yml for amd64 and arm64 on each tag.
# By hand, after `npm run pack:mcp`:
#   docker build -t oltc-mcp:$(node -p "require('./pack/package.json').version") .
FROM node:20-alpine
LABEL org.opencontainers.image.source="https://github.com/erict16/oltc-selector"
LABEL org.opencontainers.image.description="oltc-mcp: OLTC/OCTC tap-changer selection as an MCP server. No network, no prices."
WORKDIR /app
COPY pack/bin/oltc-mcp.js ./oltc-mcp.js
USER node
ENV HOST=0.0.0.0 PORT=8787 OLTC_NO_UPDATE_CHECK=1
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=3s CMD sh -c 'wget -qO- "http://127.0.0.1:${PORT:-8787}/healthz" || exit 1'
CMD ["node", "oltc-mcp.js", "--http"]
