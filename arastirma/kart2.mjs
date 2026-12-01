import { hamGetir } from './ham.mjs';
const r = await hamGetir(process.argv[2]);
const s = r.metin.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
let i = s.search(/ECZANES[İI]/);
const linkler = [...new Set([...r.metin.matchAll(/(?:href|value)=["']([^"']*nobet[^"']*)["']/gi)].map((m) => m[1]))].slice(0, 12);
console.log(r.durum, r.url, 'ilk ECZANESİ@', i, '| nobet linkleri:', linkler.join(' '));
if (i > 0) console.log(s.slice(Math.max(0, i - 400), i + 500).replace(/\s+/g, ' '));
