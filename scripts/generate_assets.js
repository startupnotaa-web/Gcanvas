const sharp = require('sharp');
const fs = require('fs');

async function generateAssets() {
  console.log('Generating assets...');
  
  const svgBuffer = fs.readFileSync('./apps/web/public/favicon.svg');

  // Create og-image.png (1200x630)
  await sharp(svgBuffer)
    .resize(1200, 630, {
      fit: 'contain',
      background: { r: 5, g: 6, b: 8, alpha: 1 } // #050608
    })
    .flatten({ background: { r: 5, g: 6, b: 8 } }) // to ensure transparent parts become dark
    .png()
    .toFile('./apps/web/public/og-image.png');

  console.log('og-image.png created');

  // Create apple-touch-icon.png (180x180)
  await sharp(svgBuffer)
    .resize(180, 180, {
      fit: 'contain',
      background: { r: 5, g: 6, b: 8, alpha: 1 }
    })
    .flatten({ background: { r: 5, g: 6, b: 8 } })
    .png()
    .toFile('./apps/web/public/apple-touch-icon.png');
  
  console.log('apple-touch-icon.png created');

  // Create favicons (16x16, 32x32)
  await sharp(svgBuffer)
    .resize(32, 32)
    .png()
    .toFile('./apps/web/public/favicon-32.png');
    
  await sharp(svgBuffer)
    .resize(16, 16)
    .png()
    .toFile('./apps/web/public/favicon-16.png');
    
  console.log('favicons created');
}

generateAssets().catch(console.error);
