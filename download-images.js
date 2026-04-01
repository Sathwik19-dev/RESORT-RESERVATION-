const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'server', 'data', 'db.json');
const cssPath = path.join(__dirname, 'client', 'src', 'index.css');
const imgDir = path.join(__dirname, 'client', 'public', 'images');

if (!fs.existsSync(imgDir)) {
    fs.mkdirSync(imgDir, { recursive: true });
}

async function downloadImage(url, filepath) {
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" } });
    if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.statusText}`);
    const buffer = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(filepath, buffer);
}

async function run() {
    try {
        console.log("Reading DB...");
        const dbContent = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
        
        for (let i = 0; i < dbContent.resorts.length; i++) {
            const resort = dbContent.resorts[i];
            const imgUrl = resort.image;
            if (imgUrl.startsWith('http')) {
                const filename = `resort${resort.id}.jpg`;
                const filepath = path.join(imgDir, filename);
                console.log(`Downloading ${filename} from ${imgUrl}...`);
                await downloadImage(imgUrl, filepath);
                resort.image = `/images/${filename}`;
            }
        }
        
        fs.writeFileSync(dbPath, JSON.stringify(dbContent, null, 2));
        console.log("Updated db.json");

        console.log("Reading CSS...");
        let cssContent = fs.readFileSync(cssPath, 'utf8');
        
        const heroUrl = 'https://images.unsplash.com/photo-1582719508461-905c673771fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80';
        const authUrl = 'https://images.unsplash.com/photo-1542314831-c6a420325142?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80';
        
        console.log(`Downloading hero.jpg...`);
        await downloadImage(heroUrl, path.join(imgDir, 'hero.jpg'));
        
        console.log(`Downloading auth-hero.jpg...`);
        await downloadImage(authUrl, path.join(imgDir, 'auth-hero.jpg'));
        
        cssContent = cssContent.replace(heroUrl, '/images/hero.jpg');
        cssContent = cssContent.replace(authUrl, '/images/auth-hero.jpg');
        
        fs.writeFileSync(cssPath, cssContent);
        console.log("Updated index.css");
        
        console.log("All done!");
    } catch (err) {
        console.error("Error:", err);
    }
}

run();
