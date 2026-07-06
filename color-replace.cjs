const fs = require('fs');
const path = require('path');

const dir = './src';
const walk = (d) => {
  let results = [];
  const list = fs.readdirSync(d);
  list.forEach((file) => {
    file = path.join(d, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      results.push(file);
    }
  });
  return results;
};

const files = walk(dir);
files.forEach(f => {
  let content = fs.readFileSync(f, 'utf8');
  
  // Safe replacements
  content = content.replace(/bg-slate-50/g, 'bg-transparent');
  content = content.replace(/bg-slate-100/g, 'bg-teal-50');
  content = content.replace(/bg-slate-200/g, 'bg-teal-100');
  content = content.replace(/bg-slate-300/g, 'bg-teal-200');
  content = content.replace(/text-slate-800/g, 'text-teal-950');
  content = content.replace(/text-slate-700/g, 'text-teal-900');
  content = content.replace(/text-slate-600/g, 'text-teal-800/80');
  content = content.replace(/text-slate-500/g, 'text-teal-900/50');
  content = content.replace(/text-slate-400/g, 'text-teal-900/30');
  content = content.replace(/border-slate-800/g, 'border-teal-900');
  content = content.replace(/border-slate-200/g, 'border-teal-100');
  content = content.replace(/border-slate-100/g, 'border-teal-50/50');
  
  content = content.replace(/bg-blue-100/g, 'bg-teal-100');
  content = content.replace(/text-blue-500/g, 'text-teal-500');
  content = content.replace(/text-blue-600/g, 'text-teal-600');
  content = content.replace(/text-blue-700/g, 'text-teal-700');
  content = content.replace(/text-blue-800/g, 'text-teal-800');
  content = content.replace(/text-blue-900/g, 'text-teal-900');
  content = content.replace(/bg-blue-50/g, 'bg-teal-50');
  content = content.replace(/border-blue-500/g, 'border-teal-400');
  content = content.replace(/ring-blue-100/g, 'ring-teal-100');
  content = content.replace(/ring-blue-200/g, 'ring-teal-200');
  
  content = content.replace(/bg-orange-100/g, 'bg-rose-100');
  content = content.replace(/text-orange-600/g, 'text-rose-500');
  content = content.replace(/text-orange-500/g, 'text-teal-600');
  content = content.replace(/bg-orange-500/g, 'bg-teal-600');
  content = content.replace(/bg-orange-600/g, 'bg-teal-700');
  content = content.replace(/bg-orange-50/g, 'bg-teal-50');
  content = content.replace(/border-orange-500/g, 'border-teal-500');
  content = content.replace(/border-orange-600/g, 'border-teal-600');
  content = content.replace(/ring-orange-500/g, 'ring-teal-500');

  content = content.replace(/bg-slate-900/g, 'bg-teal-950');
  
  fs.writeFileSync(f, content);
});
console.log('Colors replaced.');
