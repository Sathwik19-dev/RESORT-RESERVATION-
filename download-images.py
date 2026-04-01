import json
import os
import urllib.request
from urllib.error import HTTPError

db_path = os.path.join('server', 'data', 'db.json')
css_path = os.path.join('client', 'src', 'index.css')
img_dir = os.path.join('client', 'public', 'images')

os.makedirs(img_dir, exist_ok=True)

def download_image(url, filepath, fallback_url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req) as response:
            with open(filepath, 'wb') as f:
                f.write(response.read())
    except HTTPError as e:
        print(f"Failed to download {url}: {e}. Trying fallback...")
        req = urllib.request.Request(fallback_url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req) as response:
            with open(filepath, 'wb') as f:
                f.write(response.read())
    except Exception as e:
        print(f"Error {e}. Trying fallback...")
        req = urllib.request.Request(fallback_url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req) as response:
            with open(filepath, 'wb') as f:
                f.write(response.read())

with open(db_path, 'r', encoding='utf-8') as f:
    db_content = json.load(f)

for resort in db_content['resorts']:
    img_url = resort['image']
    if img_url.startswith('http'):
        filename = f"resort{resort['id']}.jpg"
        filepath = os.path.join(img_dir, filename)
        print(f"Downloading {filename}...")
        fallback = f"https://picsum.photos/seed/{resort['id']}/800/600"
        download_image(img_url, filepath, fallback)
        resort['image'] = f"/images/{filename}"

with open(db_path, 'w', encoding='utf-8') as f:
    json.dump(db_content, f, indent=2)
print("Updated db.json")

with open(css_path, 'r', encoding='utf-8') as f:
    css_content = f.read()

hero_url = 'https://images.unsplash.com/photo-1582719508461-905c673771fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80'
auth_url = 'https://images.unsplash.com/photo-1542314831-c6a420325142?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80'

print("Downloading hero.jpg...")
download_image(hero_url, os.path.join(img_dir, 'hero.jpg'), "https://picsum.photos/seed/hero/1920/1080")
print("Downloading auth-hero.jpg...")
download_image(auth_url, os.path.join(img_dir, 'auth-hero.jpg'), "https://picsum.photos/seed/auth/1920/1080")

css_content = css_content.replace(hero_url, '/images/hero.jpg')
css_content = css_content.replace(auth_url, '/images/auth-hero.jpg')

# Also handle relative paths in css if they are at client/src
# Wait, index.css is at client/src, but images are built to /images.
# The express/vite dev server serves /images from public folder!
# So url('/images/hero.jpg') works in CSS?
# Vite handles root absolute paths in CSS by looking in the public folder. So url('/images/hero.jpg') works.

with open(css_path, 'w', encoding='utf-8') as f:
    f.write(css_content)
print("Updated index.css")

print("All done!")
