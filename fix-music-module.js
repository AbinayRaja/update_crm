const fs = require('fs');
const path = require('path');

const filePath = path.join('C:', 'Projects', 'yourfarm', 'node_modules', 'react-native-track-player', 'android', 'src', 'main', 'java', 'com', 'doublesymmetry', 'trackplayer', 'module', 'MusicModule.kt');

console.log('Reading:', filePath);
let content = fs.readFileSync(filePath, 'utf-8');

// We will find lines containing "= scope.launch {" and modify them.
// Let's do it by scanning lines.
const lines = content.split('\n');
let modifiedCount = 0;

for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.includes('fun ') && line.includes('= scope.launch {')) {
        // Let's verify it has @ReactMethod annotation in the previous few lines
        let hasReactMethod = false;
        for (let k = Math.max(0, i - 3); k < i; k++) {
            if (lines[k].includes('@ReactMethod')) {
                hasReactMethod = true;
                break;
            }
        }

        if (hasReactMethod) {
            console.log(`Fixing function at line ${i + 1}: ${line.trim()}`);
            // Replace "= scope.launch {" with "{ scope.launch {"
            lines[i] = line.replace('= scope.launch {', '{ scope.launch {');
            
            // Find the matching closing brace.
            // We start counting braces from after the "scope.launch {" open brace.
            let braceCount = 1;
            let found = false;
            let j = i + 1;
            while (j < lines.length) {
                const currentLine = lines[j];
                for (let charIndex = 0; charIndex < currentLine.length; charIndex++) {
                    const char = currentLine[charIndex];
                    if (char === '{') {
                        braceCount++;
                    } else if (char === '}') {
                        braceCount--;
                        if (braceCount === 0) {
                            // We found the matching closing brace for scope.launch {
                            // We need to add a closing brace to close the function block.
                            // Insert it right after the closing brace on this line.
                            lines[j] = currentLine.substring(0, charIndex + 1) + ' }' + currentLine.substring(charIndex + 1);
                            found = true;
                            break;
                        }
                    }
                }
                if (found) break;
                j++;
            }
            if (found) {
                modifiedCount++;
            } else {
                console.error(`Error: Could not find matching closing brace for function at line ${i + 1}`);
            }
        }
    }
}

if (modifiedCount > 0) {
    const newContent = lines.join('\n');
    fs.writeFileSync(filePath, newContent, 'utf-8');
    console.log(`Successfully fixed ${modifiedCount} functions in MusicModule.kt!`);
} else {
    console.log('No functions needed fixing or none were modified.');
}
