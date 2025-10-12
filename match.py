from PIL import Image, ImageDraw, ImageFont
from moviepy.editor import *
import random
import os

# === Settings ===
input_text = "my arshan"
font_path = "arialbd.ttf"  # use bold font; change path if needed
font_size = 100
frame_size = (800, 400)
output_video = "match_cut.mp4"
frames_folder = "frames"
duration_per_letter = 0.4

# Create folder for frames
if not os.path.exists(frames_folder):
    os.makedirs(frames_folder)

# Random color and angle function
def random_style():
    return (
        (random.randint(0, 255), random.randint(0, 255), random.randint(0, 255)),
        random.randint(-20, 20)
    )

# Load font
font = ImageFont.truetype(font_path, font_size)

# Generate frames
x_offset = 50
frame_paths = []
for i, char in enumerate(input_text):
    img = Image.new("RGB", frame_size, (245, 245, 245))  # light newspaper background
    draw = ImageDraw.Draw(img)

    for j in range(i + 1):
        ch = input_text[j]
        color, angle = random_style()

        # Create single character image
        char_img = Image.new("RGBA", (150, 150), (0, 0, 0, 0))
        char_draw = ImageDraw.Draw(char_img)
        char_draw.text((20, 20), ch.upper(), font=font, fill=color)

        # Rotate and paste
        rotated = char_img.rotate(angle, expand=1)
        img.paste(rotated, (x_offset + j * 80, 120), rotated)

    frame_path = f"{frames_folder}/frame_{i}.png"
    img.save(frame_path)
    frame_paths.append(frame_path)

# Create animation
clips = [ImageClip(m).set_duration(duration_per_letter) for m in frame_paths]
video = concatenate_videoclips(clips, method="compose")
video.write_videofile(output_video, fps=24)

# Clean up (optional)
# import shutil
# shutil.rmtree(frames_folder)
