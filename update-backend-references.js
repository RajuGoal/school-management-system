// Script to update hardcoded references to backend files
import fs from 'fs';
import path from 'path';

const updateFrontendFiles = async () => {
  const srcDir = './src';

  // Function to recursively search through directories
  const searchDirectory = (dir) => {
    const files = fs.readdirSync(dir);
    
    for (const file of files) {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);
      
      if (stat.isDirectory()) {
        // Recursively search subdirectories
        searchDirectory(filePath);
      } else {
        // Skip non-JS/TS files
        if (!filePath.endsWith('.js') && !filePath.endsWith('.jsx') && !filePath.endsWith('.ts') && !filePath.endsWith('.tsx')) {
          continue;
        }
        
        // Read file content
        let content = fs.readFileSync(filePath, 'utf8');
        let modified = false;
        
        // Check for imports from './server' or '../server'
        if (content.includes('./server') || content.includes('../server')) {
          // Update import paths to point to the new backend location
          content = content.replace(/from ['"]\.\.\/server['"]/g, 'from "../backend/server"');
          content = content.replace(/from ['"]\.\/server['"]/g, 'from "./backend/server"');
          modified = true;
        }
        
        // Check for API URLs referencing localhost:5000 directly
        if (content.includes('localhost:5000')) {
          console.log(`File ${filePath} contains hardcoded reference to localhost:5000`);
        }
        
        // Save the file if modified
        if (modified) {
          fs.writeFileSync(filePath, content, 'utf8');
          console.log(`Updated file: ${filePath}`);
        }
      }
    }
  };
  
  // Start the search
  searchDirectory(srcDir);
  console.log('Finished updating frontend references to backend');
};

updateFrontendFiles().catch(err => console.error('Error updating references:', err)); 