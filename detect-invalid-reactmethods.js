const fs = require('fs');
const path = require('path');

const walk = (dir) => {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach((file) => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            if (!file.includes('node_modules' + path.sep + 'react-native' + path.sep) && 
                !file.includes('.git') && 
                !file.includes('android' + path.sep + 'build')) {
                results = results.concat(walk(file));
            }
        } else {
            if (file.endsWith('.kt') || file.endsWith('.java')) {
                results.push(file);
            }
        }
    });
    return results;
};

const scanFiles = () => {
    const nodeModulesPath = path.join('C:', 'Projects', 'yourfarm', 'node_modules');
    console.log('Scanning files in:', nodeModulesPath);
    const files = walk(nodeModulesPath);
    console.log(`Found ${files.length} Kotlin/Java files.`);

    files.forEach((file) => {
        const content = fs.readFileSync(file, 'utf-8');
        if (content.includes('@ReactMethod')) {
            // Find functions annotated with @ReactMethod
            // In Kotlin, check for '= scope.launch' or '=.*launch' or other patterns
            const lines = content.split('\n');
            for (let i = 0; i < lines.length; i++) {
                if (lines[i].includes('@ReactMethod')) {
                    // Check next few lines for 'fun ' and '='
                    let j = i + 1;
                    let methodLine = '';
                    while (j < lines.length && j < i + 5) {
                        if (lines[j].includes('fun ')) {
                            methodLine = lines[j];
                            break;
                        }
                        j++;
                    }
                    if (methodLine && methodLine.includes('=') && !methodLine.includes('isBlockingSynchronousMethod')) {
                        console.log(`Potential issue in ${file} at line ${j + 1}:`);
                        console.log(`  Annotation: ${lines[i].trim()}`);
                        console.log(`  Method: ${methodLine.trim()}`);
                    }
                }
            }
        }
    });
};

scanFiles();
