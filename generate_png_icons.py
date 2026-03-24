#!/usr/bin/env python3
"""
Generate simple PNG icons without PIL/Pillow
Uses raw PNG encoding with zlib compression
"""

import struct
import zlib
import os

def create_png_chunk(chunk_type, data):
    """Create a PNG chunk with type and data"""
    chunk = chunk_type + data
    crc = zlib.crc32(chunk) & 0xffffffff
    return struct.pack('>I', len(data)) + chunk + struct.pack('>I', crc)

def create_png(width, height, rgb_data):
    """Create a PNG file from raw RGB data"""
    # PNG signature
    signature = b'\x89PNG\r\n\x1a\n'
    
    # IHDR chunk
    ihdr_data = struct.pack('>IIBBBBB', width, height, 8, 2, 0, 0, 0)
    ihdr = create_png_chunk(b'IHDR', ihdr_data)
    
    # IDAT chunk (compressed image data)
    raw_data = b''
    for row in range(height):
        raw_data += b'\x00'  # Filter type: None
        for col in range(width):
            idx = (row * width + col) * 3
            raw_data += bytes(rgb_data[idx:idx+3])
    
    compressed = zlib.compress(raw_data)
    idat = create_png_chunk(b'IDAT', compressed)
    
    # IEND chunk
    iend = create_png_chunk(b'IEND', b'')
    
    return signature + ihdr + idat + iend

def create_icon(size, color_hex):
    """Create a simple colored square icon with a letter 'A'"""
    # Parse color
    color_hex = color_hex.lstrip('#')
    r = int(color_hex[0:2], 16)
    g = int(color_hex[2:4], 16)
    b = int(color_hex[4:6], 16)
    
    # Create RGB data
    rgb_data = []
    for y in range(size):
        for x in range(size):
            # Simple "A" pattern in the center
            center_x = size // 2
            center_y = size // 2
            
            # Draw a simple A shape
            # Left diagonal: x = center_x - (y - top)
            # Right diagonal: x = center_x + (y - top)
            # Crossbar at middle
            
            margin = size // 4
            top = margin
            bottom = size - margin
            
            # Check if pixel is part of "A"
            is_a = False
            if top <= y <= bottom:
                progress = (y - top) / (bottom - top)
                left_x = center_x - int((bottom - y) * 0.4)
                right_x = center_x + int((bottom - y) * 0.4)
                
                # Legs of A
                if abs(x - left_x) <= 1 or abs(x - right_x) <= 1:
                    is_a = True
                
                # Crossbar
                if abs(y - (top + (bottom - top) // 2)) <= 1:
                    if left_x + 2 <= x <= right_x - 2:
                        is_a = True
            
            if is_a:
                rgb_data.extend([255, 255, 255])  # White A
            else:
                rgb_data.extend([r, g, b])  # Background color
    
    return create_png(size, size, rgb_data)

def main():
    # Icons directory
    icons_dir = '/root/.openclaw/workspace/autocorrect-extension/icons'
    os.makedirs(icons_dir, exist_ok=True)
    
    # Create icons in different sizes
    sizes = [16, 48, 128]
    color = '#4285f4'  # Google Blue
    
    for size in sizes:
        png_data = create_icon(size, color)
        filepath = os.path.join(icons_dir, f'icon{size}.png')
        with open(filepath, 'wb') as f:
            f.write(png_data)
        print(f"✅ Created {filepath}")
    
    print(f"\n🎉 All icons generated in {icons_dir}")

if __name__ == '__main__':
    main()
