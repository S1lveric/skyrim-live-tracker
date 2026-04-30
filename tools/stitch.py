import os
import re
from PIL import Image

# Increase max image pixels to avoid DecompressionBomb warning
Image.MAX_IMAGE_PIXELS = None

folder = r"C:\Users\juanc\.gemini\antigravity\scratch\skyrim-live-tracker\public\My Web Sites\Data\textures\terrain\tamriel"

# We want to map X: -64, -32, 0, 32 -> col: 0, 1, 2, 3
# and Y: 32, 0, -32, -64 -> row: 0, 1, 2, 3
xs = [-64, -32, 0, 32]
ys = [32, 0, -32, -64]

TILE_ORIG_SIZE = 4096
TILE_NEW_SIZE = 4096
MAP_SIZE = TILE_NEW_SIZE * 4 # 16384x16384

print("Creating blank map image...")
# Background black
final_map = Image.new("RGB", (MAP_SIZE, MAP_SIZE), (0, 0, 0))

for filename in os.listdir(folder):
    if not filename.endswith(".dds"): continue
    
    # parse tamriel.32.X.Y.dds
    match = re.match(r"tamriel\.32\.(-?\d+)\.(-?\d+)\.dds", filename)
    if not match: continue
    
    x_val = int(match.group(1))
    y_val = int(match.group(2))
    
    if x_val not in xs or y_val not in ys:
        print(f"Skipping unknown coordinate tile: {filename}")
        continue
        
    col = xs.index(x_val)
    row = ys.index(y_val)
    
    print(f"Processing {filename} at grid ({col}, {row})...")
    
    try:
        with Image.open(os.path.join(folder, filename)) as img:
            img = img.convert("RGB")
            # Resize
            img = img.resize((TILE_NEW_SIZE, TILE_NEW_SIZE), Image.Resampling.LANCZOS)
            # Paste
            final_map.paste(img, (col * TILE_NEW_SIZE, row * TILE_NEW_SIZE))
    except Exception as e:
        print(f"Failed to process {filename}: {e}")

out_path = r"C:\Users\juanc\.gemini\antigravity\scratch\skyrim-live-tracker\public\skyrim_map.jpg"
print(f"Saving combined map to {out_path}...")
final_map.save(out_path, "JPEG", quality=85)
print("Done!")
