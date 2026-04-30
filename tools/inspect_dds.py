import os
from PIL import Image

folder = r"C:\Users\juanc\.gemini\antigravity\scratch\skyrim-live-tracker\public\My Web Sites\Data\textures\terrain\tamriel"
files = [f for f in os.listdir(folder) if f.endswith('.dds')]

if files:
    fpath = os.path.join(folder, files[0])
    try:
        with Image.open(fpath) as img:
            print(f"File: {files[0]}")
            print(f"Format: {img.format}")
            print(f"Size: {img.size}")
            print(f"Mode: {img.mode}")
    except Exception as e:
        print(f"Error: {e}")
else:
    print("No DDS files found.")
