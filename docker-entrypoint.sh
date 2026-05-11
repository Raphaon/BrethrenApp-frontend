#!/bin/sh
set -e

cat > /app/public/runtime-config.js <<EOF
window.__BRETHREN_CONFIG__ = {
  apiUrl: '${NEXT_PUBLIC_API_URL}',
  appUrl: '${NEXT_PUBLIC_APP_URL}'
};
EOF

exec node server.js
