// Prüft den Inhalt einer gefüllten Vorlage. Aufruf: node pruefe-inhalt.js DATEI.html
// Nutzt dieselbe Prüfung wie die Ansicht #pruefung. Sie steckt in der HTML-Datei selbst.
const fs=require('fs'),vm=require('vm');
const datei=process.argv[2];
if(!datei){console.log('Aufruf: node pruefe-inhalt.js DATEI.html');process.exit(2)}
const html=fs.readFileSync(datei,'utf8');
const teil=id=>{const a=html.indexOf('<script id="'+id+'">');return a<0?'':html.slice(html.indexOf('>',a)+1,html.indexOf('</script>',a))};
const raum=vm.createContext({});
let ergebnis;
try{
 // Beide Blöcke teilen sich ihre Namen. Ein doppelter Name würde die Seite leer lassen.
 new vm.Script(teil('inhalt')+'\n'+teil('kern'));
 if(teil('formelsatz'))vm.runInContext('var self=this;'+teil('formelsatz'),raum);
 vm.runInContext(teil('kern').split('// Steuerung der Vorlage.')[0],raum);
 ergebnis=vm.runInContext(teil('inhalt')+'\n;pruefeInhalt(INHALT,typeof katex==="undefined"?undefined:katex)',raum)
}catch(e){console.log('FEHLER Der Block INHALT lässt sich nicht lesen: '+e.message);process.exit(1)}
ergebnis.fehler.forEach(t=>console.log('FEHLER  '+t));
ergebnis.hinweise.forEach(t=>console.log('Hinweis '+t));
console.log(ergebnis.fehler.length+' Fehler, '+ergebnis.hinweise.length+' Hinweise. Fachliche Richtigkeit ist nicht geprüft.');
process.exit(ergebnis.fehler.length?1:0);
