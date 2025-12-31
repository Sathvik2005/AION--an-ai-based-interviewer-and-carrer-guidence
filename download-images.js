import fs from 'fs';
import https from 'https';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const images = [
  {
    url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1600&auto=format&fit=crop',
    dest: 'public/assets/img/hero.jpg',
  },
  {
    url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=1600&auto=format&fit=crop',
    dest: 'public/assets/img/office.jpg',
  },
];

const downloadImage = (url, dest) => {
  const file = fs.createWriteStream(path.join(process.cwd(), dest));
  https.get(url, (response) => {
    response.pipe(file);
    file.on('finish', () => {
      file.close();
      console.log(`Downloaded ${dest}`);
    });
  }).on('error', (err) => {
    fs.unlink(dest, () => {}); 
    console.error(`Error downloading ${dest}: ${err.message}`);
  });
};

images.forEach((img) => {
  downloadImage(img.url, img.dest);
});
