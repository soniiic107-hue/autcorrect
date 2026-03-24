#!/bin/bash
# Generate placeholder icons for the extension

# Create icons directory
mkdir -p icons

# Generate SVG icon
cat > icons/icon.svg << 'EOF'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <rect width="128" height="128" rx="20" fill="#4285f4"/>
  <path d="M30 40 L64 25 L98 40 L98 55 L64 40 L30 55 Z" fill="white"/>
  <path d="M30 65 L64 50 L98 65 L98 80 L64 65 L30 80 Z" fill="white"/>
  <path d="M30 90 L64 75 L98 90 L98 100 L64 85 L30 100 Z" fill="white"/>
  <circle cx="100" cy="100" r="20" fill="#ff5252"/>
  <text x="100" y="107" font-size="20" fill="white" text-anchor="middle" font-family="Arial">A</text>
</svg>
EOF

echo "Icon SVG created at icons/icon.svg"
echo "Please convert to PNG files:"
echo "- icon16.png (16x16)"
echo "- icon48.png (48x48)"
echo "- icon128.png (128x128)"
