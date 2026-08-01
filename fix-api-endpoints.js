// Fix API endpoints in all components
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Directories to scan
const directoriesPath = [
  path.join(__dirname, 'src', 'pages'),
  path.join(__dirname, 'src', 'components')
];

// Fix both double API prefixes and remove API prefixes since baseURL includes it
const endpointReplacements = [
  // First fix double prefixes if they exist
  { from: "'/api/api/", to: "'/api/" },
  
  // Then remove API prefixes since baseURL includes it
  { from: "'/api/students", to: "'/students" },
  { from: "'/api/classes", to: "'/classes" },
  { from: "'/api/teachers", to: "'/teachers" },
  { from: "'/api/assignments", to: "'/assignments" },
  { from: "'/api/materials", to: "'/materials" },
  { from: "'/api/grades", to: "'/grades" },
  { from: "'/api/attendance", to: "'/attendance" }
];

// Function to scan for .tsx files recursively
async function scanDirectory(directory) {
  const files = fs.readdirSync(directory);
  
  for (const file of files) {
    const fullPath = path.join(directory, file);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      await scanDirectory(fullPath);
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      await processFile(fullPath);
    }
  }
}

// Process and fix the API endpoints in a file
async function processFile(filePath) {
  console.log(`Processing ${filePath}...`);
  
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;
  
  // Look for API endpoints and update them
  for (const replacement of endpointReplacements) {
    const { from, to } = replacement;
    
    if (content.includes(from)) {
      content = content.replace(new RegExp(from, 'g'), to);
      modified = true;
    }
  }
  
  // Save the modified file
  if (modified) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated API endpoints in ${filePath}`);
  }
}

async function main() {
  console.log('Scanning and fixing API endpoints...');
  
  for (const directory of directoriesPath) {
    console.log(`\nScanning directory: ${directory}`);
    await scanDirectory(directory);
  }
  
  console.log('\nDone!');
}

main(); 