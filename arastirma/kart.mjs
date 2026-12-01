import { hamGetir } from './ham.mjs';
const s = (await hamGetir(process.argv[2])).metin.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
const i = s.search(/<strong[^>]*>[^<]*ECZ/);
console.log(s.slice(Math.max(0, i - (+process.argv[3] || 600)), i + 900).replace(/\s+/g, ' '));
