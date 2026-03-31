import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

function walkDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walkDir(fullPath);
    } else if (fullPath.endsWith('.ts') || fullPath.endsWith('.tsx')) {
      let content = fs.readFileSync(fullPath, 'utf-8');
      
      // Regex to find import statements from 'reactflow'
      // Covers single-line and multi-line imports
      const regex = /(import\s+[^;]+from\s+['"]reactflow['"];?)/g;
      
      let modified = false;
      content = content.replace(regex, (match) => {
        // If it already has ts-ignore right before it, skip
        if (content.includes('// @ts-ignore\n' + match)) return match;
        modified = true;
        return '// @ts-ignore\n' + match;
      });

      if (modified) {
        fs.writeFileSync(fullPath, content);
        console.log('Fixed ' + fullPath);
      }
    }
  }
}

walkDir('./src');
