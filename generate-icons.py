#!/usr/bin/env python3
"""
Generate placeholder icons for AutoCorrect extension
Requires: pip install pillow
"""

try:
    from PIL import Image, ImageDraw, ImageFont
    import os

    def create_icon(size):
        """Create a simple icon with the given size"""
        img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        # Background (rounded rectangle)
        corner_radius = size // 6
        draw.rounded_rectangle(
            [0, 0, size-1, size-1],
            radius=corner_radius,
            fill='#4285f4'
        )
        
        # Draw horizontal lines (representing text)
        line_y_positions = [size * 0.3, size * 0.5, size * 0.7]
        line_widths = [size * 0.7, size * 0.5, size * 0.6]
        
        for i, y in enumerate(line_y_positions):
            width = line_widths[i]
            x_start = (size - width) / 2
            draw.line(
                [(x_start, y), (x_start + width, y)],
                fill='white',
                width=max(2, size // 20)
            )
        
        # Draw "A" badge in corner
        badge_radius = size // 4
        badge_x = size - badge_radius - 2
        badge_y = size - badge_radius - 2
        
        draw.ellipse(
            [badge_x - badge_radius, badge_y - badge_radius,
             badge_x + badge_radius, badge_y + badge_radius],
            fill='#ff5252'
        )
        
        # Add "A" text
        try:
            font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", size // 3)
        except:
            font = ImageFont.load_default()
        
        text = "A"
        bbox = draw.textbbox((0, 0), text, font=font)
        text_width = bbox[2] - bbox[0]
        text_height = bbox[3] - bbox[1]
        
        text_x = badge_x - text_width / 2
        text_y = badge_y - text_height / 2 - size // 20
        
        draw.text((text_x, text_y), text, fill='white', font=font)
        
        return img

    # Create icons directory
    os.makedirs('icons', exist_ok=True)
    
    # Generate icons in different sizes
    sizes = [16, 48, 128]
    
    for size in sizes:
        icon = create_icon(size)
        icon.save(f'icons/icon{size}.png', 'PNG')
        print(f"✅ Created icons/icon{size}.png")
    
    print("\n🎉 All icons generated successfully!")
    print("You can now load the extension in Chrome.")

except ImportError:
    print("❌ PIL/Pillow not installed.")
    print("Install it with: pip install pillow")
    print("\nAlternatively, create your own icons:")
    print("- icons/icon16.png (16x16)")
    print("- icons/icon48.png (48x48)")
    print("- icons/icon128.png (128x128)")
