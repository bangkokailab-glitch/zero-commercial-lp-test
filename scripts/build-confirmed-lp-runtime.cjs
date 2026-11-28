// Confirmed preview only: retain shared runtime behavior, guard temporarily collapsed connectors.
// The comparison pages continue to use the unchanged page-bundle.js.
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');
const root = path.resolve(__dirname, '../service/lp');
const config = JSON.parse(fs.readFileSync(path.join(root, 'asset-bundle.config.json'), 'utf8'));
const anchor = 'const end=points[points.length-1],prev=points[points.length-2];';
const guard = `// A layout update can momentarily collapse an arrow to a single vertex.
        if(points.length<2){arrow.line.setAttribute('d','');arrow.head.setAttribute('d','');continue;}
        ${anchor}`;
const source = config.js.map(file => {
  let code = fs.readFileSync(path.join(root, file), 'utf8');
  if (file === 'strategy-expansion-motion.js') {
    if (code.split(anchor).length !== 2) throw new Error('Recheck connector guard against the current source.');
    code = code.replace(anchor, guard);
  }
  return `/* ${file} */\n${code}\n;`;
}).join('\n');
const result = esbuild.transformSync(source, {loader:'js', minify:true, legalComments:'inline', target:['chrome100','safari15']});
fs.writeFileSync(path.join(root, 'confirmed-page-runtime-20261129.js'), result.code);
console.log(JSON.stringify({file:'confirmed-page-runtime-20261129.js',bytes:Buffer.byteLength(result.code)}));
