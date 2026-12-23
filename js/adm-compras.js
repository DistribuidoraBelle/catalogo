/* ═══════════════════════════════════════════════════════════════════════════════════════════
   AYUDANTE DE COMPRAS (y borradores de pedido al proveedor) — sale de belle.html el 2026-12-11.
   Es el mismo código, sin cambios, en el mismo orden (dos tramos seguidos). Se carga con `defer`: el navegador lo baja en
   paralelo y lo ejecuta antes de que arranque el panel (el ingreso automático corre después de `load`), así que todo lo que
   define está disponible igual que antes. belle.html pesa ~390 KB menos y este archivo queda guardado en el navegador
   aunque el panel se actualice.
   ═══════════════════════════════════════════════════════════════════════════════════════════ */
// Carga marcas únicas del catálogo (productos.empresa) y las agrega a las conocidas.
// Llamada al cargar el módulo de compras-ia.
function _bcCargarMarcasCatalogo(){
  try{
    if(!Array.isArray(prods))return;
    var set={};
    window._BC_MARCAS_CONOCIDAS.forEach(function(m){set[m.toLowerCase()]=true;});
    prods.forEach(function(p){
      if(p.empresa){
        // Primera parte antes de "—" o "-" si la hay (ej: "Afnan Perfumes — Dubai" → "Afnan Perfumes")
        var m = String(p.empresa).split(/[—\-]/)[0].trim().toLowerCase();
        if(m && m.length>=2 && !set[m]){
          set[m]=true;
          window._BC_MARCAS_CONOCIDAS.push(m);
        }
      }
    });
    // Ordenar por longitud descendente para matchear primero las más largas
    window._BC_MARCAS_CONOCIDAS.sort(function(a,b){return b.length-a.length;});
  }catch(e){console.warn('[bc] marcas catalogo:',e);}
}

// Extrae la marca al principio del string, devolviendo {marca, resto}
// Reconoce marcas multipalabra (ej: "Maison Alhambra ..." → marca='Maison Alhambra')
function _bcExtraerMarca(s){
  if(!s) return {marca:'', resto:''};
  var low = s.toLowerCase().trim();
  for(var i=0;i<window._BC_MARCAS_CONOCIDAS.length;i++){
    var m = window._BC_MARCAS_CONOCIDAS[i];
    if(low.indexOf(m)===0){
      // matchó al principio; verificar que la marca termine en límite de palabra
      var siguiente = low.charAt(m.length);
      if(siguiente==='' || siguiente===' ' || /[^a-z]/.test(siguiente)){
        // Reconstruir con Title Case de la marca original
        var marcaTC = m.replace(/\w+/g, function(w){
          var low2=['de','la','el','al','du','le','les','van','von','di','da','&'];
          return low2.indexOf(w.toLowerCase())>=0 ? w.toLowerCase() :
            w.charAt(0).toUpperCase()+w.slice(1).toLowerCase();
        });
        return {marca: marcaTC, resto: s.substring(m.length).trim().replace(/^[\-–—]\s*/,'')};
      }
    }
  }
  // Fallback: primera palabra como marca
  var partes = s.trim().split(/\s+/);
  return {marca: partes[0]||'', resto: partes.slice(1).join(' ')};
}

function bcNormalizarNombre(raw){
  // Input:  "AFNAN 9AM POUR FEMME EDP 100ML"
  // Output: "Afnan - 9AM Pour Femme | EDP | 100ml"
  if(!raw) return raw;
  var s = raw.trim();
  // Detect type: EDP/EDT/EAU/EXTRAIT/PARFUM
  var typeRe = /\b(EDP|EDT|EDC|EAU DE PARFUM|EAU DE TOILETTE|EXTRAIT DE PARFUM|EXTRAIT|PARFUM|ELIXIR)\b/i;
  var volRe  = /\b(\d+\s*ML)\b/i;
  var typeM  = s.match(typeRe);
  var volM   = s.match(volRe);
  var tipo   = typeM ? typeM[1].toUpperCase() : null;
  var vol    = volM  ? volM[1].toLowerCase().replace(/\s+/,'') : null;
  // Remove type and vol from name
  var nombre = s.replace(typeRe,'').replace(volRe,'').replace(/\s+/g,' ').trim();
  // Title case (preservando palabras minúsculas como "de", "la", etc.)
  nombre = nombre.replace(/\w+/g, function(w){
    var low = ['de','la','el','al','du','le','les','van','von','di','da'];
    return low.indexOf(w.toLowerCase())>=0 ? w.toLowerCase() :
      w.charAt(0).toUpperCase()+w.slice(1).toLowerCase();
  });
  // Remove leading PERFUME
  nombre = nombre.replace(/^Perfume\s+/i,'').trim();
  // MEJORA (2026-05-12): extraer marca multipalabra
  var extr = _bcExtraerMarca(nombre);
  var brand = extr.marca;
  var rest  = extr.resto;
  var result = brand + (rest?' - '+rest:'');
  if(tipo && vol) result += ' | '+tipo+' | '+vol;
  else if(tipo)   result += ' | '+tipo;
  else if(vol)    result += ' | '+vol;
  return result;
}

// ── SIMILITUD ───────────────────────────────────────────────────
// FIX (2026-05-13): REESCRITO TOTALMENTE.
// El usuario reportó que los proveedores escriben bien los nombres.
// Lógica nueva, simple y confiable:
//   1. Normalizar quitando tildes, símbolos, mayúsculas, espacios extra
//   2. Extraer volumen (ml/oz) - si difiere, NO match
//   3. Match exacto de palabras del nombre (sin orden)
//   4. Si todas las palabras del más corto están en el más largo → match
window._bcNormCache = {};
window._bcWordsCache = {};
window._bcVolumenCache = {};

// Normaliza string: minúsculas, sin tildes, sin símbolos.
// NO elimina ml/edp/etc — eso lo manejamos aparte.
function bcNorm(s){
  if(!s) return '';
  if(window._bcNormCache.hasOwnProperty(s)) return window._bcNormCache[s];
  var r = s.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'')  // quitar tildes
    .replace(/[^a-z0-9\s]/g,' ')                       // quitar símbolos
    .replace(/\s+/g,' ').trim();
  window._bcNormCache[s] = r;
  return r;
}

// Extrae volumen del string (en ml). "100ml", "100 ml", "3.4 oz" → 100
function _bcExtraerVolumen(s){
  if(!s) return null;
  if(window._bcVolumenCache.hasOwnProperty(s)) return window._bcVolumenCache[s];
  var low = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  // ml: 100ml, 100 ml, 100Ml
  var mMl = low.match(/(\d{2,4})\s*ml\b/);
  if(mMl){
    var v = parseInt(mMl[1]);
    window._bcVolumenCache[s] = v;
    return v;
  }
  // oz: 3.4oz, 1.7 oz → convertir a ml (1oz ≈ 29.57ml, redondeado al estándar)
  var mOz = low.match(/(\d+(?:[.,]\d+)?)\s*(?:oz|fl\s*oz)\b/);
  if(mOz){
    var oz = parseFloat(mOz[1].replace(',','.'));
    var ml;
    // Mapeos comunes a tamaños estándar
    if(oz >= 3.0 && oz <= 3.6) ml = 100;
    else if(oz >= 1.5 && oz <= 1.8) ml = 50;
    else if(oz >= 0.9 && oz <= 1.1) ml = 30;
    else ml = Math.round(oz * 29.57);
    window._bcVolumenCache[s] = ml;
    return ml;
  }
  window._bcVolumenCache[s] = null;
  return null;
}

// Devuelve las palabras "significativas" del nombre — sin volumen, sin tipo (EDP/EDT),
// sin stopwords mínimas. Hace match EXACTO así que no se filtran muchas cosas.
function bcWords(s){
  if(!s) return [];
  if(window._bcWordsCache.hasOwnProperty(s)) return window._bcWordsCache[s];
  var r = bcNorm(s)
    // Quitar tipo de perfume (no aporta al matching)
    .replace(/\b(edp|edt|edc|eau de parfum|eau de toilette|parfum|extrait|cologne|colonia)\b/g,' ')
    // Quitar volumen completo (números + ml/oz)
    .replace(/\d+\s*(?:ml|oz)\b/g,' ')
    // Quitar "for her/him/men/women/unisex" (no aporta + a veces los proveedores cambian)
    .replace(/\b(for\s+(?:her|him|men|women|man|woman)|para\s+(?:el|ella|hombre|mujer)|unisex|hombre|mujer|men|women)\b/g,' ')
    // Quitar palabras muy genéricas
    .replace(/\b(perfume|fragancia|fragrance|spray|set|kit|body|deo|deodorant)\b/g,' ')
    // Normalizar espacios
    .replace(/\s+/g,' ').trim();
  // Splittear y quedarnos con palabras de >=2 chars
  var arr = r.split(' ').filter(function(w){return w.length>=2;});
  // FIX 2026-07: deduplicar palabras repetidas (nombres con marca duplicada tipo
  // "AFNAN AFNAN - 9am Dive" rompían el score de similitud y no macheaban solos)
  var _seen={}, _ded=[];
  for(var _di=0;_di<arr.length;_di++){ if(!_seen[arr[_di]]){ _seen[arr[_di]]=1; _ded.push(arr[_di]); } }
  arr=_ded;
  window._bcWordsCache[s] = arr;
  return arr;
}

// _bcLevenshtein y _bcWordsCercanas: se mantienen por si las usa otra función,
// pero bcSim ya NO las usa.
function _bcLevenshtein(a, b){
  if(a===b) return 0;
  if(!a.length) return b.length;
  if(!b.length) return a.length;
  var v0 = new Array(b.length+1);
  var v1 = new Array(b.length+1);
  for(var i=0;i<=b.length;i++) v0[i]=i;
  for(var i=0;i<a.length;i++){
    v1[0] = i+1;
    for(var j=0;j<b.length;j++){
      var cost = a.charCodeAt(i)===b.charCodeAt(j) ? 0 : 1;
      v1[j+1] = Math.min(v1[j]+1, v0[j+1]+1, v0[j]+cost);
    }
    for(var k=0;k<=b.length;k++) v0[k]=v1[k];
  }
  return v1[b.length];
}

// ¿Las palabras son lo suficientemente parecidas? (helper, no usado por bcSim ya)
// 2026-12-11 (velocidad): misma respuesta que antes, con menos trabajo. (1) la distancia entre dos palabras nunca es
// menor que la diferencia de largo: si esa diferencia ya supera la tolerancia, no hace falta calcular nada; (2) la
// distancia se calcula con corte (_bcLevHasta): apenas se sabe que va a superar la tolerancia, se deja de contar.
function _bcWordsCercanas(a, b){
  if(a===b) return true;
  var la=a.length, lb=b.length, d=la>lb?la-lb:lb-la;
  if(d>3) return false;
  var maxLen = la>lb?la:lb;
  if(maxLen<=3) return false;
  var tol = maxLen<=5 ? 1 : Math.floor(maxLen/4);
  if(d>tol) return false;
  // las mismas dos palabras se comparan miles de veces (el vocabulario de perfumes es chico): se recuerda la respuesta
  var m=_bcWCMem[a]; if(!m){ m=_bcWCMem[a]=Object.create(null); }
  var r=m[b];
  if(r===undefined){
    if(++_bcWCN>250000){ _bcWCMem=Object.create(null); _bcWCN=1; m=_bcWCMem[a]=Object.create(null); }
    r=m[b]=(_bcLevHasta(a, b, tol) <= tol);
  }
  return r;
}
var _bcWCMem=Object.create(null), _bcWCN=0;
// Distancia de edición con tope: devuelve la distancia exacta si es <= tope, o tope+1 si la supera.
var _bcLevV0=[], _bcLevV1=[];
function _bcLevHasta(a, b, tope){
  var la=a.length, lb=b.length;
  if(!la) return lb; if(!lb) return la;
  var v0=_bcLevV0, v1=_bcLevV1, i, j, t;
  for(j=0;j<=lb;j++) v0[j]=j;
  for(i=0;i<la;i++){
    v1[0]=i+1;
    var min=v1[0], ca=a.charCodeAt(i);
    for(j=0;j<lb;j++){
      var x=v1[j]+1, y=v0[j+1]+1, z=v0[j]+(ca===b.charCodeAt(j)?0:1);
      if(y<x) x=y; if(z<x) x=z;
      v1[j+1]=x; if(x<min) min=x;
    }
    if(min>tope) return tope+1;      // lo mínimo de cada fila no baja nunca: ya no puede entrar en el tope
    t=v0; v0=v1; v1=t;
  }
  return v0[lb];
}

// ════════════════════════════════════════════════════════════════
// bcSim — REESCRITO 2026-05-13
// Lógica simple y confiable: match exacto sobre nombre (sin tildes ni símbolos)
// y obligatorio mismo volumen (ml). Sin fuzzy ni bonus de marca.
// ════════════════════════════════════════════════════════════════
var _BC_SIM_RELLENO={perf:1,perfume:1,perfumes:1,uni:1,unisex:1,fem:1,masc:1,feminino:1,masculino:1,femenino:1,masculina:1,us:1,usa:1,exdp:1,tester:1,pride:1,edition:1,edicion:1,collection:1,coleccion:1,selo:1,novo:1,nova:1,lacrado:1,lacrada:1,original:1,importado:1,importada:1};
function bcSim(a, b){
  if(a===b) return 1.0;

  // 1. VOLUMEN: si ambos tienen volumen y son diferentes → NO MATCH (0)
  var volA = _bcExtraerVolumen(a);
  var volB = _bcExtraerVolumen(b);
  if(volA != null && volB != null && volA !== volB){
    return 0;  // 100ml vs 50ml = productos distintos aunque mismo perfume
  }

  // 2. PALABRAS DEL NOMBRE: match exacto, sin orden
  var wa = bcWords(a), wb = bcWords(b);
  if(!wa.length || !wb.length) return 0;

  var matchExact = 0;
  var usadosB = new Array(wb.length), usadosA = new Array(wa.length);
  for(var i=0;i<wa.length;i++){
    var w = wa[i];
    var idx = -1;
    // 2a. coincidencia EXACTA (no usada todavía)
    for(var j=0;j<wb.length;j++){ if(!usadosB[j] && wb[j]===w){ idx=j; break; } }
    // 2b. coincidencia CERCANA (typos/variaciones menores tipo "Sauvage"/"Savage").
    //     Conservador: _bcWordsCercanas exige largo>3 y tolerancia chica (1 edición
    //     en palabras cortas), así no machea palabras distintas.
    if(idx<0){ for(var j2=0;j2<wb.length;j2++){ if(!usadosB[j2] && _bcWordsCercanas(w, wb[j2])){ idx=j2; break; } } }
    if(idx>=0){ matchExact++; usadosB[idx]=true; usadosA[i]=true; }
  }

  // 3. F1 score (Dice): cuán parecidos son los conjuntos de palabras
  var p = matchExact/wa.length, r = matchExact/wb.length;
  var f1 = p+r>0 ? 2*p*r/(p+r) : 0;

  // 4. Si TODAS las palabras de uno están en el otro → boost a match casi total.
  // Esto cubre el caso "Maison Alhambra Salvo EDP 100ml" vs "Maison Alhambra Salvo"
  // (mismo producto, uno tiene info extra de tipo/vol que ya filtramos)
  // 🐛 FIX 2026-09-15: antes bastaba con que el corto estuviera contenido en el largo, y
  // "afnan 9pm" (9pm Elixir) empataba al 95% con "afnan 9pm night out". Ahora el boost solo
  // aplica si al largo le sobra como mucho UNA palabra (ej: "Hayaati Maleky" vs "Hayaati Al Maleky").
  if(matchExact === wa.length || matchExact === wb.length){
    // 2026-09-16: las palabras que "sobran" se cuentan solo si son distintivas. El relleno de las
    // listas (PERF FEM/MASC/UNI, US, tester, Pride/Edition) y las aclaraciones entre paréntesis
    // ("(BLACK)", "(MARROM)") no cuentan: "Perf Masc Armaf Odyssey Homme (Black)" ≈ "Armaf Odyssey Homme".
    var _soft={}; [a,b].forEach(function(t){ (String(t||'').match(/\(([^)]*)\)/g)||[]).forEach(function(g){ bcNorm(g).split(' ').forEach(function(x){ if(x)_soft[x]=1; }); }); });
    var _fill=_BC_SIM_RELLENO;
    var _sobran=0;
    for(var ia=0;ia<wa.length;ia++){ if(!usadosA[ia] && !_fill[wa[ia]] && !_soft[wa[ia]]) _sobran++; }
    for(var ib=0;ib<wb.length;ib++){ if(!usadosB[ib] && !_fill[wb[ib]] && !_soft[wb[ib]]) _sobran++; }
    if(matchExact >= 2 && _sobran <= 1){
      f1 = Math.max(f1, 0.95);
    }
  }

  // 5. Bonus pequeño si volúmenes coinciden (ambos explícitos y iguales)
  if(volA != null && volB != null && volA === volB && f1 >= 0.60){
    f1 = Math.min(1, f1 + 0.05);
  }

  return f1;
}

// FIX (2026-05-12): cache de marcas por string (mantenido para compatibilidad).
// Ya no lo usa bcSim, pero puede usarlo otra función externa.
window._bcMarcaCache = {};


// ── CARGA DE PROVEEDORES ────────────────────────────────────────
function bcToggleTexto(){
  var el=document.getElementById('bcTextoArea');
  if(el) el.style.display=el.style.display==='none'?'block':'none';
}

// Fix #7: helpers para soportar nombre custom de proveedor
function _bcGetProvNombre(){
  var sel=(document.getElementById('bcProvNombre')||{}).value||'';
  if(sel==='__OTRO__'){
    var custom=((document.getElementById('bcProvNombreCustom')||{}).value||'').trim().toUpperCase();
    return custom;
  }
  return sel.trim().toUpperCase();
}
function _bcProvNombreCambio(){
  var sel=(document.getElementById('bcProvNombre')||{}).value||'';
  var inp=document.getElementById('bcProvNombreCustom');
  if(!inp)return;
  if(sel==='__OTRO__'){
    inp.style.display='';
    setTimeout(function(){inp.focus();},50);
  } else {
    inp.style.display='none';
    inp.value='';
  }
}

function bcCargarTexto(){
  var nombre=_bcGetProvNombre();
  if(!nombre){toast('Selecciona un proveedor','twarn');return;}
  var text=document.getElementById('bcTexto').value||'';
  if(!text.trim()){toast('El texto esta vacio','twarn');return;}
  var items=_bcItemsDeTexto(text,nombre);
  if(!items.length){toast('No se detectaron productos','twarn');return;}
  var _modo=((document.getElementById('bcSumarCheck')||{}).checked)?'sumar':'reemplazar';
  // 2026-12-23: si la carga pregunta antes (reemplazo que saca renglones del pedido), el texto pegado queda por si cancela
  if(bcGuardarProveedor(nombre,items,_modo)==='pregunta') return;
  document.getElementById('bcTexto').value='';
  document.getElementById('bcTextoArea').style.display='none';
}

// 2026-12-23: un solo armado de renglones para texto pegado, .txt y PDF de texto (el .txt perdía código, marca y stock del
// proveedor: con «Sumar» cada renglón se duplicaba y no se aplicaban los macheos guardados por código)
function _bcItemsDeParse(parsed, nombre){
  return (parsed||[]).map(function(p){
    var o={nombre_proveedor:p.nombre_proveedor,nombre_norm:bcNormalizarNombre(p.nombre_proveedor),precio_usd:p.precio_usd,proveedor:nombre,codigo:p.codigo||'',marca:p.marca||''};
    if(p.estoque!=null) o.estoque=p.estoque;
    if(p._precioBajo){ o._precioBajo=true; o._precioOriginal=p._precioOriginal; }
    if(p.oferta){ o.oferta=true; if(p.precio_lista!=null) o.precio_lista=p.precio_lista; }
    return o;
  });
}
function _bcItemsDeTexto(text, nombre){
  var items=_bcItemsDeParse(comprasParseText(text), nombre);
  // 2026-12-23: se prueban los dos lectores y gana el que lea más renglones (antes, si el primero leía 1 o 2 por casualidad,
  // la lista entera quedaba reemplazada por esos pocos)
  var otros=(comprasParseAnyText(text,nombre)||[]).map(function(p){ p.nombre_norm=p.nombre_norm||bcNormalizarNombre(p.nombre_proveedor); return p; });
  var usaOtros = otros.length>items.length*1.2 || !items.length;
  // 2026-12-23 (mejora): renglones con precio que el lector no entendió → aviso con la lista para revisarlos
  var nl=usaOtros?(window._bcUltNoLeidos||[]):[];
  window._bcNoLeidosInfo = nl.length ? {prov:nombre, lineas:nl.slice(), leidos:(usaOtros?otros:items).length, ts:Date.now()} : null;
  if(nl.length) setTimeout(function(){ toast('⚠️ '+nombre+': '+nl.length+' renglón'+(nl.length===1?'':'es')+' con precio no se '+(nl.length===1?'entendió':'entendieron')+'. Tocá «Ver no leídos» arriba, en la fila de proveedores.','twarn',8000); try{ bcRenderProvsList(); }catch(e){} }, 400);
  return usaOtros ? otros : items;
}
function bcVerNoLeidos(){
  var x=window._bcNoLeidosInfo; if(!x) return;
  var ex=document.getElementById('_moBcNoLeidos'); if(ex) ex.remove();
  var mo=document.createElement('div'); mo.id='_moBcNoLeidos'; mo.className='mo open'; mo.style.zIndex='10001';
  mo.innerHTML="<div class='md' style='max-width:640px;width:96%'><div class='mh'><div class='mtt'>⚠️ "+_admEsc(x.prov)+": "+x.lineas.length+" renglones sin leer</div>"+
    "<button class='btn btn-g' onclick=\"var _m=document.getElementById('_moBcNoLeidos');if(_m)_m.remove()\">✕</button></div><div class='mb'>"+
    "<div style='font-size:.72rem;color:var(--tx3);margin-bottom:.5rem'>Se leyeron "+x.leidos+" productos. Estos renglones tienen un precio pero no se entendió el formato: si alguno es un producto, cargalo con «✎ Lista manual» o corregí el renglón en el texto y volvé a cargarlo con «Sumar».</div>"+
    "<textarea readonly rows='14' style='width:100%;box-sizing:border-box;background:var(--sur2);border:1px solid var(--bd);border-radius:6px;color:var(--tx);font-size:.72rem;font-family:monospace;padding:.5rem'>"+_admEsc(x.lineas.join('\n'))+"</textarea>"+
    "<div style='display:flex;justify-content:flex-end;gap:.4rem;margin-top:.6rem'><button class='btn btn-g' onclick=\"window._bcNoLeidosInfo=null;var _m=document.getElementById('_moBcNoLeidos');if(_m)_m.remove();bcRenderProvsList()\">Ya los revisé</button></div></div></div>";
  document.body.appendChild(mo);
}

function bcToggleManual(){
  var el=document.getElementById('bcManualArea');
  if(!el)return;
  el.style.display=el.style.display==='none'?'block':'none';
}

function bcAgregarManual(){
  var nombre=(document.getElementById('bcManNombre')||{}).value||'';
  var precio=parseFloat((document.getElementById('bcManPrecio')||{}).value||0);
  var codigo=(document.getElementById('bcManCodigo')||{}).value||'';
  var prov=_bcGetProvNombre();

  if(!nombre.trim()){toast('Ingresá el nombre del producto','twarn');return;}
  if(!prov){toast('Seleccioná un proveedor arriba','twarn');return;}

  // Crear el proveedor si no existe
  if(!bcProveedores[prov])bcProveedores[prov]=[];

  // Agregar item
  var item={
    nombre_proveedor:nombre.trim(),
    nombre_norm:(typeof bcNormalizarNombre==='function'?bcNormalizarNombre(nombre.trim()):nombre.trim()),
    precio_usd:precio||0,
    codigo:codigo.trim()||null,
    estoque:null,
    _manual:true
  };
  bcProveedores[prov].push(item);
  if(!bcPedidos[prov])bcPedidos[prov]={items:{}};
  bcMatchCache=null;

  // Limpiar campos
  document.getElementById('bcManNombre').value='';
  document.getElementById('bcManPrecio').value='';
  document.getElementById('bcManCodigo').value='';

  // Guardar en borrador
  var d=drafts.find(function(x){return x.id===activeDraftId;});
  if(d){d.proveedores=bcProveedores;d.pedidos=bcPedidos;draftPersist();}

  bcRenderProvsList();
  bcRenderMain();
  toast('Producto agregado: '+nombre.trim(),'tok');
}

// ═══════════════════════════════════════════════════════════════════
// 📘 LISTA PROPIA (2026-10-01): proveedores sin lista (SUPREME). Usamos nuestro catálogo
// como lista, Ger completa el precio en u$d y queda guardado en proveedor_precios_propios.
// Los ítems viajan al ayudante como cualquier lista, con _propio + producto_id (macheo exacto).
// ═══════════════════════════════════════════════════════════════════
var _bcPropio={prov:'',precios:{},q:'',filtro:'todos',marca:'',cargado:false};
var _bcPropioTimers={};
function bcTogglePropio(){
  var area=document.getElementById('bcPropioArea'); if(!area) return;
  if(area.style.display!=='none'){ area.style.display='none'; return; }
  var prov=_bcGetProvNombre();
  if(!prov){ toast('Elegí el proveedor arriba (por ejemplo SUPREME)','twarn'); return; }
  if(!prods||!prods.length){ toast('Cargando productos, probá en un segundo','twarn'); return; }
  area.style.display='';
  var pe=document.getElementById('bcPropioProv'); if(pe) pe.textContent=prov;
  if(_bcPropio.prov!==prov){ _bcPropio.prov=prov; _bcPropio.precios={}; _bcPropio.cargado=false; }
  var ms=document.getElementById('bcPropioMarca');
  if(ms){ var mk={}; _bcPropioProds().forEach(function(p){ if(p.empresa) mk[p.empresa.toUpperCase()]=1; }); ms.innerHTML='<option value="">Todas las marcas</option>'+Object.keys(mk).sort().map(function(m){ return '<option value="'+m+'"'+(m===_bcPropio.marca?' selected':'')+'>'+m+'</option>'; }).join(''); }
  var tb=document.getElementById('bcPropioTbody'); if(tb&&!_bcPropio.cargado) tb.innerHTML='<tr><td colspan="5" style="padding:.6rem;color:var(--tx3);font-size:.7rem">Cargando precios guardados…</td></tr>';
  Promise.all([_bcPropioCargarPrecios(prov), _bcPropioCargarUltimas()]).then(bcPropioRender);
}
// Última compra recibida de cada producto (precio real pagado, proveedor y fecha)
function _bcPropioCargarUltimas(){
  if(_bcPropio.ult) return Promise.resolve(_bcPropio.ult);
  return Promise.all([
    apiGet('pedidos_proveedor_items','select=id,producto_id,precio_usd,pedido_id&producto_id=not.is.null&order=id.desc&limit=6000').catch(function(){return [];}),
    apiGet('pedidos_proveedor','select=id,proveedor,fecha_pedido,estado,created_at&order=id.desc&limit=1500').catch(function(){return [];})
  ]).then(function(res){
    var peds={}; (Array.isArray(res[1])?res[1]:[]).forEach(function(p){ peds[p.id]=p; });
    var ult={};
    (Array.isArray(res[0])?res[0]:[]).forEach(function(it){
      var p=peds[it.pedido_id]; if(!p||p.estado==='cancelado') return;
      var f=p.fecha_pedido||String(p.created_at||'').slice(0,10);
      var cur=ult[it.producto_id];
      if(!cur || f>cur.fecha || (f===cur.fecha && it.id>cur.id)) ult[it.producto_id]={precio:Number(it.precio_usd)||0,prov:String(p.proveedor||'').toUpperCase(),fecha:f,id:it.id};
    });
    _bcPropio.ult=ult; return ult;
  });
}
function _bcPropioUltHTML(pid){
  var u=_bcPropio.ult&&_bcPropio.ult[pid]; if(!u||!(u.precio>0)) return '<span style="color:var(--tx3)">—</span>';
  var f=u.fecha?u.fecha.slice(8,10)+'/'+u.fecha.slice(5,7)+'/'+u.fecha.slice(2,4):'';
  var mismo=u.prov===String(_bcPropio.prov||'').toUpperCase();
  return '<span style="color:'+(mismo?'var(--green)':'var(--tx)')+';font-weight:700">u$d '+u.precio.toFixed(2)+'</span><div style="font-size:.56rem;color:'+(mismo?'var(--green)':'var(--tx3)')+'">'+u.prov+(f?' · '+f:'')+'</div>';
}
function bcPropioUsarUltimas(){
  var prov=String(_bcPropio.prov||'').toUpperCase(); if(!prov) return;
  var n=0;
  _bcPropioProds().forEach(function(p){
    var r=_bcPropio.precios[p.id]; if(r&&r.precio_usd>0) return;
    var u=_bcPropio.ult&&_bcPropio.ult[p.id]; if(!u||u.prov!==prov||!(u.precio>0)) return;
    _bcPropioSet(prov,p.id,'precio_usd',u.precio); n++;
  });
  bcPropioRender();
  toast(n?('Se completaron '+n+' precios con la última compra a '+prov):('No hay compras anteriores a '+prov+' para completar'),n?'tok':'twarn');
}
function _bcPropioCargarPrecios(prov){
  return apiGet('proveedor_precios_propios','select=producto_id,precio_usd,codigo&proveedor=eq.'+encodeURIComponent(prov)+'&limit=5000').then(function(rows){
    var m={}; (Array.isArray(rows)?rows:[]).forEach(function(r){ m[r.producto_id]={precio_usd:Number(r.precio_usd)||0,codigo:r.codigo||''}; });
    _bcPropio.precios=m; _bcPropio.cargado=true; return m;
  }).catch(function(){ toast('No se pudieron leer los precios guardados','terr'); _bcPropio.cargado=true; return _bcPropio.precios; });
}
function _bcPropioProds(){
  return (prods||[]).filter(function(p){ return p && p.activo!==false && p.tipo!=='regaleria'; })
    .sort(function(a,b){ return String(a.empresa||'').localeCompare(String(b.empresa||''))||String(a.nombre||'').localeCompare(String(b.nombre||'')); });
}
function _bcPropioItem(p, rec){
  return {nombre_proveedor:p.nombre, nombre_norm:(typeof bcNormalizarNombre==='function'?bcNormalizarNombre(p.nombre):p.nombre), precio_usd:Number(rec&&rec.precio_usd)||0,
          codigo:(rec&&rec.codigo)||null, estoque:null, marca:p.empresa||'', proveedor:_bcPropio.prov, _propio:true, producto_id:p.id};
}
function bcPropioRender(){
  var tb=document.getElementById('bcPropioTbody'); if(!tb) return;
  var lista=_bcPropioProds(), q=norm(_bcPropio.q||''), f=_bcPropio.filtro, mk=_bcPropio.marca;
  var con=0; lista.forEach(function(p){ var r=_bcPropio.precios[p.id]; if(r&&r.precio_usd>0) con++; });
  var rs=document.getElementById('bcPropioResumen'); if(rs) rs.textContent=con+' con precio · '+(lista.length-con)+' sin precio · '+lista.length+' productos';
  var bu=document.getElementById('bcPropioUsarUlt');
  if(bu){ var provU=String(_bcPropio.prov||'').toUpperCase(), nU=0; lista.forEach(function(p){ var r=_bcPropio.precios[p.id]; if(r&&r.precio_usd>0) return; var u=_bcPropio.ult&&_bcPropio.ult[p.id]; if(u&&u.prov===provU&&u.precio>0) nU++; }); bu.style.display=nU?'':'none'; bu.textContent='⤵ Usar últimas compras a '+provU+' ('+nU+')'; }
  var vis=lista.filter(function(p){
    var r=_bcPropio.precios[p.id], tiene=!!(r&&r.precio_usd>0);
    if(f==='sin'&&tiene) return false; if(f==='con'&&!tiene) return false;
    if(mk&&String(p.empresa||'').toUpperCase()!==mk) return false;
    if(q&&norm(p.nombre||'').indexOf(q)<0) return false;
    return true;
  });
  var max=400;
  tb.innerHTML=vis.slice(0,max).map(function(p){
    var r=_bcPropio.precios[p.id]||{}, u=_bcPropio.ult&&_bcPropio.ult[p.id], usar=(!(r.precio_usd>0)&&u&&u.prov===String(_bcPropio.prov||'').toUpperCase()&&u.precio>0);
    return '<tr style="border-bottom:1px solid var(--bd)'+(r.precio_usd>0?'':';background:rgba(123,97,255,.05)')+'">'+
      '<td style="padding:.25rem .4rem;font-size:.72rem;color:var(--tx)">'+_genCatTag(p)+_prodMl(p)+'<div style="font-size:.58rem;color:var(--acc)">'+(p.empresa||'')+'</div></td>'+
      '<td style="padding:.25rem .4rem;text-align:right;font-size:.68rem;white-space:nowrap" title="'+((parseFloat(p.costo_ind)||0)>0?'Costo promedio cargado: u$d '+(parseFloat(p.costo_ind)||0).toFixed(2)+' + logística '+(parseFloat(p.costo_log)||0).toFixed(2):'')+'">'+_bcPropioUltHTML(p.id)+(usar?'<div><button type="button" onclick="_bcPropioSet(\''+_bcPropio.prov.replace(/'/g,"\\'")+'\','+p.id+',\'precio_usd\','+u.precio+');bcPropioRender()" style="margin-top:.15rem;font-size:.56rem;padding:.08rem .35rem;background:transparent;border:1px solid var(--green);color:var(--green);border-radius:4px;cursor:pointer">⤵ usar</button></div>':'')+'</td>'+
      '<td style="padding:.25rem .4rem;text-align:center;font-size:.68rem;color:'+((p.stock_actual||0)>0?'var(--green)':'var(--red)')+'">'+(p.stock_actual||0)+((p.en_viaje||0)>0?' <span style="color:var(--acc)">+'+p.en_viaje+'✈</span>':'')+'</td>'+
      '<td style="padding:.25rem .4rem;text-align:right;white-space:nowrap"><input type="number" step="0.01" min="0" value="'+(r.precio_usd>0?r.precio_usd:'')+'" placeholder="0.00" onchange="_bcPropioSet(\''+_bcPropio.prov.replace(/'/g,"\\'")+'\','+p.id+',\'precio_usd\',this.value)" style="width:76px;padding:.2rem .35rem;background:var(--sur2);border:1px solid '+(r.precio_usd>0?'var(--acc)':'#7b61ff')+';border-radius:4px;color:var(--acc);font-weight:700;font-size:.72rem;text-align:right"></td>'+
      '<td style="padding:.25rem .4rem"><input value="'+String(r.codigo||'').replace(/"/g,'&quot;')+'" placeholder="opcional" onchange="_bcPropioSet(\''+_bcPropio.prov.replace(/'/g,"\\'")+'\','+p.id+',\'codigo\',this.value)" style="width:90px;padding:.2rem .35rem;background:var(--sur2);border:1px solid var(--bd);border-radius:4px;color:var(--tx2);font-size:.68rem"></td>'+
    '</tr>';
  }).join('')+(vis.length>max?'<tr><td colspan="5" style="padding:.4rem;font-size:.66rem;color:var(--tx3)">Mostrando '+max+' de '+vis.length+' — afiná la búsqueda o la marca.</td></tr>':'')+(vis.length?'':'<tr><td colspan="5" style="padding:.5rem;font-size:.7rem;color:var(--tx3)">Nada que mostrar con ese filtro.</td></tr>');
}
// Guarda un precio/código propio (debounce por producto) y lo refleja en la lista cargada, si está
function _bcPropioSet(prov, pid, campo, val, desdeLista){
  if(!prov||!pid) return;
  // si el panel tenía cargado OTRO proveedor, su mapa de precios no sirve para este (antes se mezclaban)
  if(_bcPropio.prov!==prov){ _bcPropio.prov=prov; _bcPropio.precios={}; _bcPropio.cargado=false; }
  // 2026-12-23: si el panel no tenía cargado ese producto (pasa después de recargar), se parte de lo que dice el renglón de la lista;
  // antes nacía con código vacío y al cambiar solo el precio se borraba el código guardado en la base
  var rec=_bcPropio.precios[pid];
  if(!rec){ var _li=(bcProveedores[prov]||[]).find(function(x){ return x&&x._propio&&Number(x.producto_id)===Number(pid); });
    rec=_bcPropio.precios[pid]={precio_usd:_li?(+_li.precio_usd||0):0, codigo:_li&&_li.codigo?String(_li.codigo):''}; }
  if(campo==='precio_usd'){ var n=parseFloat(String(val).replace(',','.')); rec.precio_usd=(isNaN(n)||n<0)?0:Math.round(n*100)/100; }
  else rec.codigo=String(val||'').trim();
  clearTimeout(_bcPropioTimers[pid]);
  _bcPropioTimers[pid]=setTimeout(function(){
    apiUpsert('proveedor_precios_propios',{proveedor:prov,producto_id:pid,precio_usd:rec.precio_usd,codigo:rec.codigo||'',updated_at:new Date().toISOString()},'proveedor,producto_id')
      .then(function(r){ if(r&&r.error){ toast('No se guardó el precio: '+(r.message||r.error),'terr'); } })
      .catch(function(e){ toast('No se guardó el precio: '+((e&&e.message)||e),'terr'); });
  },500);
  // reflejar en la lista ya cargada en el ayudante
  var lista=bcProveedores[prov];
  if(Array.isArray(lista)){
    var it=lista.find(function(x){ return x&&x._propio&&Number(x.producto_id)===Number(pid); });
    if(it){
      it.precio_usd=rec.precio_usd; it.codigo=rec.codigo||null;
      var ped=bcPedidos[prov]&&bcPedidos[prov].items; if(ped){ Object.keys(ped).forEach(function(k){ var i=parseInt(k.slice(1)); if(lista[i]===it) ped[k].precio=rec.precio_usd; }); }
      if(campo==='precio_usd'){ _bcMatchSetPrecio(prov, lista.indexOf(it), rec.precio_usd); } else { bcMatchCache=null; }
      if(typeof draftSave==='function') draftSave();
      if(!desdeLista && bcCurrentTab==='lista' && bcCurrentProv===prov){ try{ bcRenderListaCompleta(prov); }catch(e){} }
      if(desdeLista){ try{ bcRenderFloating(); }catch(e){} try{ bcRenderPedidos(); }catch(e){} }
      if(rec.precio_usd<=0) toast('Ese producto quedó sin precio: no va a entrar en la comparativa hasta que lo cargues','twarn',4000);
    } else if(rec.precio_usd>0 && !desdeLista && lista.some(function(x){ return x&&x._propio; })){
      // la lista ya está en el ayudante y este producto no estaba: se suma
      var p=_bcProdGet(pid); if(p){ lista.push(_bcPropioItem(p,rec)); bcMatchCache=null; _bcResetFindCache(); if(typeof draftSave==='function') draftSave(); bcRenderProvsList(); if(bcCurrentTab==='lista'&&bcCurrentProv===prov){ try{ bcRenderListaCompleta(prov); }catch(e){} } }
    }
  }
  if(!desdeLista){ var rs=document.getElementById('bcPropioResumen'); if(rs){ var c=0,t=0; _bcPropioProds().forEach(function(p){ t++; var r=_bcPropio.precios[p.id]; if(r&&r.precio_usd>0) c++; }); rs.textContent=c+' con precio · '+(t-c)+' sin precio · '+t+' productos'; } }
}
// Lleva al ayudante los productos con precio (como lista del proveedor). Respeta "Sumar".
function bcPropioCargar(){
  var prov=_bcPropio.prov||_bcGetProvNombre();
  if(!prov){ toast('Elegí el proveedor arriba','twarn'); return; }
  var items=[];
  _bcPropioProds().forEach(function(p){ var r=_bcPropio.precios[p.id]; if(r&&r.precio_usd>0) items.push(_bcPropioItem(p,r)); });
  if(!items.length){ toast('Todavía no hay productos con precio para '+prov,'twarn'); return; }
  // 2026-12-23 (Ger: "puse cargar algunos precios con productos del sistema y se borró toda la lista de compras"):
  // si el proveedor YA tiene su lista cargada (la de STAR, por ejemplo), los precios propios se SUMAN a esa lista:
  // nunca la reemplazan. Antes, sin "Sumar" tildado, la lista entera pasaba a ser solo los productos con precio propio
  // y del pedido se caían todas las líneas que no estaban ahí.
  var _exist=bcProveedores[prov]||[];
  var _hayReal=_exist.some(function(it){ return it && !it._propio && !it._manual; });
  if(_hayReal){
    _bcGuardarDeshacer([prov], 'sumar los precios propios');
    var _yaProp={};
    _exist.forEach(function(it,i){ if(it && it._propio) _yaProp[it.producto_id]=i; });
    var add=0, upd=0, _camb=[];
    items.forEach(function(it){
      var pid=it.producto_id;
      if(_yaProp.hasOwnProperty(pid)){ var ex=_exist[_yaProp[pid]]; if(Math.abs((ex.precio_usd||0)-(it.precio_usd||0))>=0.005){ ex.precio_usd=it.precio_usd; _bcMatchSetPrecio(prov, _yaProp[pid], it.precio_usd); upd++; _camb.push(_yaProp[pid]); } return; }
      _exist.push(it); add++;
    });
    bcProveedores[prov]=_exist; bcMatchCache=null; _bcResetFindCache();
    _bcPedidoSyncPrecios(prov, _camb);
    window._bcListaVer=window._bcListaVer||{}; window._bcListaVer[prov]=(window._bcListaVer[prov]||0)+1;
    if(typeof draftSave==='function') draftSave();
    bcRenderProvsList(); try{ bcRenderMain(); }catch(e){}
    if(typeof bcWarmMatchCache==='function') bcWarmMatchCache();
    toast('📘 '+prov+': '+add+' sumado'+(add===1?'':'s')+(upd?' · '+upd+' precio'+(upd===1?'':'s')+' actualizado'+(upd===1?'':'s'):'')+'. La lista de '+prov+' y el pedido quedaron como estaban.','tok',6000);
    return;
  }
  var _modo=((document.getElementById('bcSumarCheck')||{}).checked)?'sumar':'reemplazar';
  // al reemplazar, conservar lo que se haya agregado a mano para este proveedor
  if(_modo==='reemplazar'){ (bcProveedores[prov]||[]).forEach(function(it){ if(it&&it._manual&&!it._propio) items.push(it); }); }
  bcGuardarProveedor(prov, items, _modo);
  toast('📘 '+prov+': '+items.length+' productos con precio propio en el ayudante','tok',4000);
}



// 2026-06-27: helpers ASM/genericos para el ayudante de compras.
// _bcParsePrecio: numero directo; o string respetando separador de miles/decimal
//   ("1,139.00"->1139, "1.139,00"->1139, "1,5"->1.5). Evita el bug parseFloat("1.139.00")=1.139.
function _bcParsePrecio(v){
  if(v==null) return NaN;
  if(typeof v==='number') return v;
  var s=String(v).trim().replace(/[^0-9.,]/g,'');
  if(!s) return NaN;
  var hasC=s.indexOf(',')>=0, hasD=s.indexOf('.')>=0;
  if(hasC&&hasD){
    if(s.lastIndexOf(',')>s.lastIndexOf('.')) s=s.replace(/\./g,'').replace(',','.'); // 1.139,00 -> 1139.00
    else s=s.replace(/,/g,''); // 1,139.00 -> 1139.00
  } else if(hasC){
    var ps=s.split(',');
    if(ps.length===2 && ps[1].length<=2) s=ps[0]+'.'+ps[1]; // 1,5 -> 1.5
    else s=s.replace(/,/g,''); // 1,139 -> 1139
  }
  return parseFloat(s);
}
// ── STAR · "Catálogo digital" en PDF (2026-12-02) ─────────────────────────────────────────────
// STAR ahora también manda la lista como catálogo con fotos: una página por marca ("MARCA: AFNAN") y una tarjeta por
// producto con el nombre, "CÓD. 86158" y "US$ 19,40". pdf.js lo entrega corrido, así:
//   MARCA: AFNAN  Preços especiais no ATACADO … PARAGUAI  AFNAN  PERF MASC AFNAN 9PM (BLACK) EDP 100ML  CÓD.  86158  US$  19,40  AFNAN  PERF …
// Devuelve los ítems, o null si el texto no es de este formato (así siguen probando los demás lectores).
// OJO: la tarjeta corta los nombres largos con "…" (se pierde el final, casi siempre "EDP 100ML"). Esos ítems van con
// _truncado=true y después _bcStarCompletarNombres intenta devolverles el nombre entero.
function _bcParseStarCatalogo(txt, prov){
  txt=String(txt||'');
  if(!/MARCA:/i.test(txt)) return null;
  var reIt=/C[ÓO]D\.?\s*(\d{3,9})\s+US\$\s*(\d{1,3}(?:\.\d{3})+,\d{2}|\d+,\d{1,2}|\d+(?:\.\d{1,2})?)/g;
  if((txt.match(reIt)||[]).length<5) return null;
  var reCab=/MARCA:\s*(.+?)\s+Pre[çc]os especiais no ATACADO\s+Consulte o seu vendedor!?\s*CAT[ÁA]LOGO DIGITAL\s+PRODUTOS ORIGINAIS\s+PARAGUAI/i;
  var reSuelto=/Pre[çc]os especiais no ATACADO|Consulte o seu vendedor!?|CAT[ÁA]LOGO DIGITAL|PRODUTOS ORIGINAIS|SEM IMAGEM/gi;
  var items=[], vistos={}, marca='';
  txt.split(/[\r\n\f]+/).forEach(function(pag){
    var cuerpo=pag, m=reCab.exec(pag);
    if(m){ marca=m[1].replace(/\s+/g,' ').trim(); cuerpo=pag.slice(m.index+m[0].length); }
    else { var m2=/MARCA:\s*(.+?)\s{2,}/i.exec(pag); if(m2){ marca=m2[1].replace(/\s+/g,' ').trim(); cuerpo=pag.slice(m2.index+m2[0].length); } }
    cuerpo=cuerpo.replace(/Pre[çc]os,\s*disponibilidade[\s\S]*$/i,' ').replace(/P[áa]gina\s+\d+\s+de\s+\d+/gi,' ');
    var marcaU=marca.toUpperCase(), ult=0, mm; reIt.lastIndex=0;
    while((mm=reIt.exec(cuerpo))){
      var nom=cuerpo.slice(ult,mm.index).replace(reSuelto,' ').replace(/\s+/g,' ').trim(); ult=reIt.lastIndex;
      // arriba de cada tarjeta va la marca sola: se saca (una vez) para quedarnos con el nombre
      if(marcaU && nom.toUpperCase().indexOf(marcaU+' ')===0) nom=nom.slice(marcaU.length).trim();
      var trunc=/(\.{2,}|…)\s*$/.test(nom); if(trunc) nom=nom.replace(/\s*(\.{2,}|…)\s*$/,'').trim();
      var ps=mm[2]; if(ps.indexOf(',')>=0) ps=ps.replace(/\./g,'').replace(',','.');
      var precio=parseFloat(ps), cod=mm[1];
      if(!nom || nom.length<3 || !(precio>0) || vistos[cod]) continue;
      vistos[cod]=1;
      // nombre cortado: la última palabra suele quedar por la mitad ("… (BLACK) ED", "… EXD", "… EDP 10"). Para machear
      // se saca ese resto (un pedazo de EDP/EDT/EXTRAIT/PARFUM o de los ml), que si no cuenta como una palabra rara más.
      var nomM=nom;
      if(trunc){ var _tk=nom.split(' '), _u=_tk.length?_tk[_tk.length-1].toUpperCase():'';
        var _esResto=/^\d{1,3}M?$/.test(_u) || ['EDP','EDT','EDC','EXDP','EXTRAIT','PARFUM','ELIXIR','EAU'].some(function(w){ return _u.length<w.length && w.indexOf(_u)===0; });
        if(_esResto && _tk.length>3) nomM=_tk.slice(0,-1).join(' '); }
      var it={nombre_proveedor:nom+(trunc?'…':''), nombre_norm:bcNormalizarNombre(nomM), precio_usd:precio, proveedor:prov, codigo:cod, marca:''};
      if(trunc){ it._truncado=true; it._marcaPag=marca; }   // el "…" final avisa que el nombre vino cortado
      items.push(it);
    }
  });
  return items.length>=5 ? items : null;
}
// ── MEGAELECTRONICOS (Importadora Americas S.A.) · catálogo en PDF (2026-12-21) ────────────────────────────────
// Una tarjeta por producto, agrupadas por "MARCA: ADYAN (7)". pdf.js lo entrega corrido, así:
//   MARCA: ADYAN (7)  PERFUME MAS ARABE ADYAN AL FARES EDP  100ML (480982)  1630978  Pr. A   U$ 17,50  PERFUME MAS …
// = nombre (en una o dos líneas, cortado con "..." si es largo) + código + "Pr. A U$ precio". El archivo puede traer varios
// catálogos pegados (cada uno con su portada "IMPORTADORA AMERICAS S.A. … produto(s)"). Devuelve los ítems, o null si el texto
// no es de este formato (así siguen probando los demás lectores).
// Para machear se limpia el nombre: sin el prefijo "PERFUME MAS / FEM / UNI (ARABE)" y sin la referencia entre paréntesis
// "(480982)" (es un número interno del proveedor, no del perfume). El código del proveedor queda en `codigo` (con él se
// recuerdan los macheos que se corrigen a mano). Los nombres cortados van con _truncado, igual que el catálogo de STAR.
function _bcParseAmericasCatalogo(txt, prov){
  txt=String(txt||'');
  var reIt=/(?:^|\s)(\d{5,9})\s+Pr\.\s*[A-Z]\s+U\$\s*(\d{1,3}(?:\.\d{3})+,\d{2}|\d+,\d{1,2}|\d+(?:\.\d{1,2})?)/g;
  if((txt.match(reIt)||[]).length<5) return null;
  if(!/IMPORTADORA\s+AMERICAS|MARCA:\s*[^()]+\(\d+\)/i.test(txt)) return null;
  var reMarca=/MARCA:\s*([^()]+?)\s*\(\d+\)/gi;
  var reCab=/IMPORTADORA\s+AMERICAS[\s\S]*?pr[eé]vio\.?/gi;   // portada de cada catálogo
  var items=[], vistos={}, marca='';
  var lim=function(n){
    return n.replace(/(^|\s)\d{1,3}\s*\/\s*\d{1,3}(?=\s|$)/g,' ')        // número de página "12 / 27"
            .replace(/\s+/g,' ').trim();
  };
  txt.split(/[\r\n\f]+/).forEach(function(pag){
    pag=pag.replace(reCab,' ');
    var ult=0, mm; reIt.lastIndex=0;
    while((mm=reIt.exec(pag))){
      var trozo=pag.slice(ult, mm.index); ult=reIt.lastIndex;
      // si en el medio hay un "MARCA: …" se toma la marca y el nombre empieza después
      var mk, finM=-1; reMarca.lastIndex=0;
      while((mk=reMarca.exec(trozo))){ marca=mk[1].replace(/\s+/g,' ').trim(); finM=reMarca.lastIndex; }
      if(finM>=0) trozo=trozo.slice(finM);
      var crudo=lim(trozo);
      var trunc=/(\.{2,}|…)\s*$/.test(crudo); if(trunc) crudo=crudo.replace(/\s*(\.{2,}|…)\s*$/,'').trim();
      // si lo que se cortó fue solo la referencia "(1116…" o el nombre ya llegó hasta los ml ("… EDP 100ML…"), el nombre está entero
      if(trunc && (/\(\s*\d*\s*$/.test(crudo) || /\d+\s*ML\s*$/i.test(crudo))) trunc=false;
      var ps=mm[2]; if(ps.indexOf(',')>=0) ps=ps.replace(/\./g,'').replace(',','.');
      var precio=parseFloat(ps), cod=mm[1];
      if(!crudo || crudo.length<4 || !(precio>0) || vistos[cod]) continue;
      vistos[cod]=1;
      // nombre limpio: sin prefijo de la lista y sin la referencia interna entre paréntesis (entera o cortada al final)
      var _gm=crudo.match(/^PERFUMES?\s+(MAS(C|CULINO)?|FEM(ININO|ENINO)?|UNI(SEX)?)\s+/i), _gp=_gm?(/^F/i.test(_gm[1])?'fem':/^M/i.test(_gm[1])?'mas':'U'):'';
      var nom=crudo.replace(/^PERFUMES?\s+(MAS(C|CULINO)?|FEM(ININO|ENINO)?|UNI(SEX)?)\s+/i,'').replace(/^PERFUMES?\s+/i,'')
                   .replace(/^ARABE\s+/i,'')
                   .replace(/\s*\(\s*\d{3,}\s*\)/g,' ')
                   .replace(/\s*\(\s*\d*\s*$/,'')
                   .replace(/\s+/g,' ').trim();
      if(nom.length<3) continue;
      // nombre cortado: la última palabra suele quedar por la mitad ("… EDP 10", "… ELIXIR PARFUM INTENS"): para machear se saca
      var nomM=nom;
      if(trunc){ var _tk=nom.split(' '), _u=_tk.length?_tk[_tk.length-1].toUpperCase():'';
        var _esResto=/^\d{1,3}M?L?$/.test(_u) || ['EDP','EDT','EDC','EXDP','EXTRAIT','PARFUM','ELIXIR','EAU','INTENSE','INTENSO','ABSOLU'].some(function(w){ return _u.length<w.length && w.indexOf(_u)===0; });
        if(_esResto && _tk.length>3) nomM=_tk.slice(0,-1).join(' '); }
      var it={nombre_proveedor:nom+(trunc?'…':''), nombre_norm:bcNormalizarNombre(nomM), precio_usd:precio, proveedor:prov, codigo:cod, marca:''};
      if(_gp) it.genero=_gp;   // 2026-12-22: el género que dice la lista (se saca del nombre pero se usa para machear)
      if(trunc){ it._truncado=true; it._marcaPag=marca; }
      items.push(it);
    }
  });
  return items.length>=5 ? items : null;
}
// A los nombres cortados les devuelve el nombre entero cuando se puede saber cuál es sin dudas: se busca, entre los
// nombres completos que ya conocemos de ese proveedor (la lista que estaba cargada —p. ej. la de texto— y los pedidos
// anteriores), el ÚNICO que empieza igual; si hay varios (mismo perfume en 50 y 100 ml) decide el precio. Si no se
// puede decidir, queda el nombre cortado y se machea por lo que se lee (Ger lo corrige a mano y queda guardado por código).
function _bcStarCompletarNombres(items, conocidos){
  var pool=[], visto={};
  (conocidos||[]).forEach(function(c){ if(!c||c._truncado) return; var n=String(c.nombre_proveedor||c.nombre||'').replace(/\s+/g,' ').trim(); if(n.length<8) return;
    if(/(\.{2,}|…)\s*$/.test(n)) return;   // 2026-12-23: un nombre de un pedido anterior que también vino cortado no sirve para completar
    var k=n.toUpperCase(); if(visto[k]) return; visto[k]=1; pool.push({u:k, n:n, p:parseFloat(c.precio_usd)||0}); });
  var hechos=0, cortados=0;
  if(!pool.length){ (items||[]).forEach(function(it){ if(it._truncado) cortados++; }); return {completados:0, cortados:cortados}; }
  (items||[]).forEach(function(it){
    if(!it._truncado) return; cortados++;
    var pre=String(it.nombre_proveedor||'').replace(/\s*(\.{2,}|…)\s*$/,'').toUpperCase(); if(pre.length<12) return;
    var c=pool.filter(function(x){ return x.u.length>pre.length && x.u.indexOf(pre)===0; });
    if(c.length>1){ var porPrecio=c.filter(function(x){ return x.p>0 && Math.abs(x.p-it.precio_usd)<0.011; }); if(porPrecio.length===1) c=porPrecio; }
    if(c.length!==1) return;
    it.nombre_proveedor=c[0].n; it.nombre_norm=bcNormalizarNombre(c[0].n); delete it._truncado; it._completado=true; hechos++;
  });
  return {completados:hechos, cortados:cortados};
}

// Carga el catálogo PDF de STAR: completa los nombres cortados con lo que ya se conoce del proveedor y guarda la lista.
function _bcStarCargar(nombre, items, modo){
  var existentes=bcProveedores[nombre]||[];
  var seguir=function(hist){
    var r={completados:0,cortados:0};
    try{ r=_bcStarCompletarNombres(items, existentes.concat(hist||[])); }catch(e){ console.error('[bc] completar nombres',e); }
    // "Sumar" sobre una lista de texto (que no trae códigos): al ítem viejo con el mismo nombre se le anota el código,
    // así la lista nueva lo ACTUALIZA en vez de duplicarlo.
    if(modo==='sumar' && existentes.length){
      var porNom={}; items.forEach(function(it){ if(!it._truncado) porNom[bcNorm(it.nombre_proveedor||'')]=it.codigo; });
      existentes.forEach(function(e){ if(e && !e.codigo){ var c=porNom[bcNorm(e.nombre_proveedor||'')]; if(c) e.codigo=c; } });
    }
    bcGuardarProveedor(nombre, items, modo);
    var falt=r.cortados-r.completados;
    if(r.cortados && typeof toast==='function') toast('📕 Catálogo PDF de '+nombre+': '+r.cortados+' nombres vienen cortados en el PDF'+(r.completados?' · '+r.completados+' completados con lo que ya conocíamos':'')+(falt?' · '+falt+' quedan con "…" (se machean por lo que se lee; si alguno queda mal, corregilo y se guarda por código)':''),'tok',10000);
  };
  var q; try{ q=apiGet('pedidos_proveedor_items','select=nombre_proveedor,precio_usd,pedidos_proveedor!inner(proveedor)&pedidos_proveedor.proveedor=eq.'+encodeURIComponent(nombre)+'&order=id.desc&limit=3000'); }catch(e){ q=null; }
  Promise.resolve(q).then(function(h){ seguir(Array.isArray(h)?h:[]); }, function(){ seguir([]); });
}

// _bcCodigoLimpio: si Excel guardo el codigo NNNN-N como fecha, lo reconstruye (Date o string ISO/locale).
function _bcCodigoLimpio(v){
  if(v==null) return '';
  if(v instanceof Date && !isNaN(v)) return v.getUTCFullYear()+'-'+(v.getUTCMonth()+1);
  var s=String(v).trim();
  var m=s.match(/^(\d{3,4})-0?(\d{1,2})-\d{1,2}(?:[T ]|$)/); // ISO "6982-03-01..."
  if(m) return m[1]+'-'+String(parseInt(m[2],10));
  m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{3,4})$/);           // "3/1/6982"
  if(m) return m[3]+'-'+String(parseInt(m[1],10));
  return s;
}

function bcCargarArchivo(input, modo){
  var nombre=_bcGetProvNombre();
  if(!nombre){toast('Selecciona un proveedor primero','twarn');input.value='';return;}
  var file=input.files[0];
  if(!file){return;}
  input.value='';
  var ext=file.name.split('.').pop().toLowerCase();
  // modo de carga: 'precios' (forzado por el botón de precios bajos) o según el check "Sumar"
  var _modo = modo || (((document.getElementById('bcSumarCheck')||{}).checked)?'sumar':'reemplazar');
  bcShowProvLoading(nombre);

  if(ext==='pdf'){
    // Try PDF.js first (works for PDFs with embedded text)
    // If text content is empty/tiny, fall back to Tesseract OCR (for scanned/image PDFs)
    function loadTesseract(cb){
      if(window.Tesseract){cb();return;}
      var s=document.createElement('script');
      s.src='https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/5.1.0/tesseract.min.js';
      s.onload=function(){setTimeout(cb,200);};
      s.onerror=function(){toast('Error cargando OCR','terr'); _bcLimpiarLoading(nombre);};
      document.head.appendChild(s);
    }
    function doOCR(arrayBuf){
      // Show progress bar in the provider loading area
      var progWrap=document.getElementById('bcProvLoading')||document.querySelector('[id*="Loading"]');
      function setProgress(cur,total){
        var pct=Math.round(cur/total*100);
        var el=document.getElementById('bcOcrProgress');
        if(el) el.textContent='OCR pagina '+cur+'/'+total+' ('+pct+'%)';
        else toast('OCR pagina '+cur+'/'+total,'twarn');
      }
      loadTesseract(function(){
        var T=window.Tesseract;
        if(!T){toast('Tesseract no disponible','terr');return;}
        var lib=window['pdfjs-dist/build/pdf'];
        lib.GlobalWorkerOptions.workerSrc='';
        lib.getDocument({data:new Uint8Array(arrayBuf)}).promise.then(function(pdf){
          var totalPages=pdf.numPages;
          // Inject progress indicator
          var loadEl=document.getElementById('bcProvLoadingText');
          if(loadEl) loadEl.innerHTML='<span id="bcOcrProgress">OCR pagina 1/'+totalPages+'...</span><br><small style="color:var(--tx3)">Esto tarda 30-60 seg. Proxima vez usa el .txt que genera Belle.</small>';
          var allText='';
          function processPage(idx){
            if(idx>=totalPages){
              var items=_bcItemsDeTexto(allText,nombre);
              if(!items.length){ toast('El OCR no encontró productos en el PDF','twarn'); _bcLimpiarLoading(nombre); return; }
              bcGuardarProveedor(nombre,items,_modo);
              return;
            }
            setProgress(idx+1,totalPages);
            pdf.getPage(idx+1).then(function(page){
              // Scale 1.2: mucho mas rapido que 2.0, suficiente para OCR de texto grande
              var vp=page.getViewport({scale:1.2});
              var canvas=document.createElement('canvas');
              var ctx=canvas.getContext('2d');
              canvas.width=vp.width; canvas.height=vp.height;
              page.render({canvasContext:ctx,viewport:vp}).promise.then(function(){
                return T.recognize(canvas,'eng+spa',{
                  logger:function(){},
                  tessedit_char_whitelist:'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789./ -+|'
                });
              }).then(function(result){
                allText+=result.data.text+'\n';
                canvas.width=1; canvas.height=1; // liberar memoria
                processPage(idx+1);
              }).catch(function(){processPage(idx+1);});
            }).catch(function(){ processPage(idx+1); });
          }
          processPage(0);
        }).catch(function(e){ console.error('[bc] OCR PDF:',e); toast('No se pudo abrir el PDF para el OCR','terr'); _bcLimpiarLoading(nombre); });
      });
    }
    function doParse(){
      var lib=window['pdfjs-dist/build/pdf'];
      if(!lib){toast('Error cargando PDF.js','terr');_bcLimpiarLoading(nombre);return;}
      lib.GlobalWorkerOptions.workerSrc='';
      var rd=new FileReader();
      rd.onload=function(e){
        var buf=e.target.result;
        lib.getDocument({data:new Uint8Array(buf)}).promise
          .then(function(pdf){
            var ps=[];for(var p=1;p<=pdf.numPages;p++) ps.push(pdf.getPage(p));
            return Promise.all(ps);
          }).then(function(pgs){
            return Promise.all(pgs.map(function(pg){return pg.getTextContent();}));
          }).then(function(cs){
            var txt=cs.map(function(c){return c.items.map(function(i){return i.str;}).join(' ');}).join('\n');
            var totalChars=txt.replace(/\s/g,'').length;
            if(totalChars<100){
              // PDF has no embedded text — use OCR
              doOCR(buf);
              return;
            }
            // STAR · catálogo digital en PDF (tarjetas con CÓD. y US$): tiene su propio lector
            var _star=null; try{ _star=_bcParseStarCatalogo(txt,nombre); }catch(_eS){ console.error('[bc] catálogo STAR',_eS); _star=null; }
            if(_star){ _bcStarCargar(nombre,_star,_modo); return; }
            // MEGAELECTRONICOS (Importadora Americas) · catálogo en PDF (tarjetas con código y "Pr. A U$"): mismo circuito que STAR
            var _ame=null; try{ _ame=_bcParseAmericasCatalogo(txt,nombre); }catch(_eA){ console.error('[bc] catálogo Americas',_eA); _ame=null; }
            if(_ame){ _bcStarCargar(nombre,_ame,_modo); return; }
            var items=_bcItemsDeTexto(txt,nombre);
            bcGuardarProveedor(nombre,items,_modo);
          }).catch(function(err){
            console.error('[bc] PDF parse error:',err);
            toast('Error procesando PDF: '+(err&&err.message||'desconocido'),'terr');
            _bcLimpiarLoading(nombre);
          });
      };
      rd.onerror=function(){toast('Error leyendo el archivo','terr');_bcLimpiarLoading(nombre);};
      rd.readAsArrayBuffer(file);
    }
    if(window['pdfjs-dist/build/pdf']){doParse();return;}
    var sc=document.createElement('script');
    sc.src='js/vendor/pdfjs-3.11.174/pdf.min.js';
    sc.onload=function(){setTimeout(doParse,100);};
    sc.onerror=function(){ toast('No se pudo cargar el lector de PDF','terr'); _bcLimpiarLoading(nombre); };
    document.head.appendChild(sc);

  } else if(ext==='xlsx'||ext==='xls'){
    function doExcel(){
      var XLSX=window.XLSX;
      if(!XLSX){toast('Error cargando SheetJS','terr');return;}
      var rd=new FileReader();
      rd.onload=function(e){
        try{
          var parseSheet=function(wb2,rawMode){
            var items=[];
            wb2.SheetNames.forEach(function(sn){
              var ws2=wb2.Sheets[sn];
              var rows=XLSX.utils.sheet_to_json(ws2,{header:1,defval:'',raw:rawMode});
              if(!rows||rows.length<4) return;
              // MEJORA (2026-05-12): detección flexible de columnas
              // Busca en las primeras 15 filas (no solo 6) y detecta múltiples sinónimos
              var hrow=-1, ncol=-1, pcol=-1, codcol=-1, marcacol=-1, stockcol=-1;
              for(var r=0;r<Math.min(rows.length,15);r++){
                var row=rows[r];
                for(var c=0;c<row.length;c++){
                  var v=String(row[c]||'').toLowerCase().trim();
                  // Nombre del producto: más sinónimos
                  if(ncol<0 && /^(descrip|descripci|nombre|nome|produto|product|articulo|art[ií]culo|detalle|item|fragancia|perfume)/.test(v)) ncol=c;
                  // Precio: incluyendo "u\$d", "usd", "$", "valor", "monto"
                  if(pcol<0 && /^(precio|preco|price|mayor|usd|u\$d|\$|valor|monto|cost|costo|atacado|atac|p\/mayor|unit)/.test(v)) pcol=c;
                  // Código (opcional)
                  if(codcol<0 && /^(c[oó]digo|codigo|cod|ref|sku|barras|ean)/.test(v)) codcol=c;
                  // Marca (opcional)
                  if(marcacol<0 && /^(marca|brand|empresa|fabricante|laboratorio)/.test(v)) marcacol=c;
                  // Stock (opcional, varios nombres)
                  if(stockcol<0 && /^(stock|estoque|inventario|disponibl|existenc|cantidad|qty)/.test(v)) stockcol=c;
                }
                if(ncol>=0 && pcol>=0){hrow=r;break;}
              }
              // Fallback heurístico: si NO encontró headers, buscar fila con texto largo + número
              if(ncol<0 || pcol<0){
                for(var r=0; r<Math.min(rows.length,30); r++){
                  var row=rows[r];
                  var nIdx=-1, pIdx=-1;
                  for(var c=0;c<row.length;c++){
                    var v=String(row[c]||'').trim();
                    var prTest=parseFloat(v.replace(/[^0-9.,]/g,'').replace(',','.'));
                    if(nIdx<0 && v.length>=5 && !/^\d+([.,]\d+)?$/.test(v)) nIdx=c;
                    else if(pIdx<0 && !isNaN(prTest) && prTest>0 && prTest<100000 && /\d/.test(v)) pIdx=c;
                  }
                  if(nIdx>=0 && pIdx>=0){
                    ncol = nIdx; pcol = pIdx; hrow = r - 1; // -1 porque esta es ya la primera fila de datos
                    break;
                  }
                }
              }
              if(ncol<0||pcol<0) return;
              rows.forEach(function(row,ri){
                if(ri<=hrow) return;
                var nom=String(row[ncol]||'').trim();
                var pr=_bcParsePrecio(row[pcol]);
                if(!nom||nom.length<3) return;
                if(/^(DESCRIPCION|CODIGO|PRODUTO|NOMBRE|NOME|PRECO|PRECIO|TOTAL|SUBTOTAL)/i.test(nom)) return;
                if(isNaN(pr)||pr<=0||pr>100000) return;
                var itm={nombre_proveedor:nom,nombre_norm:bcNormalizarNombre(nom),precio_usd:pr,proveedor:nombre};
                if(codcol>=0 && row[codcol]!=null && row[codcol]!==''){
                  itm.codigo = _bcCodigoLimpio(row[codcol]);
                }
                if(marcacol>=0 && row[marcacol]){
                  itm.marca = String(row[marcacol]).trim();
                }
                if(stockcol>=0 && row[stockcol]!=null){
                  var stk=parseInt(String(row[stockcol]).replace(/[^0-9-]/g,''));
                  if(!isNaN(stk)) itm.estoque=stk;
                }
                items.push(itm);
              });
            });
            return items;
          };
          // 2026-06-27: leer con cellDates (fechas->Date) y raw:true PRIMERO: precios numericos
          //   exactos (evita corromper "1,139.00" -> 1.139) y codigos guardados como fecha recuperables.
          var wbR=XLSX.read(new Uint8Array(e.target.result),{type:'array',cellDates:true});
          var items=parseSheet(wbR,true);
          if(!items.length){
            items=parseSheet(wbR,false); // fallback: valores formateados
          }
          bcGuardarProveedor(nombre,items,_modo);
        }catch(err){toast('Error Excel: '+err.message,'terr');console.error(err);_bcLimpiarLoading(nombre);}
      };
      rd.onerror=function(){toast('Error leyendo Excel','terr');_bcLimpiarLoading(nombre);};
      rd.readAsArrayBuffer(file);
    }
    if(window.XLSX){doExcel();return;}
    var sc2=document.createElement('script');
    sc2.src='js/vendor/xlsx-0.18.5.full.min.js';
    sc2.onload=function(){setTimeout(doExcel,100);};
    sc2.onerror=function(){ toast('No se pudo cargar el lector de Excel','terr'); _bcLimpiarLoading(nombre); };
    document.head.appendChild(sc2);
  } else {
    var rd=new FileReader();
    rd.onload=function(e){
      var items=_bcItemsDeTexto(e.target.result,nombre);
      if(!items.length){ toast('No se detectaron productos en el archivo','twarn'); _bcLimpiarLoading(nombre); return; }
      bcGuardarProveedor(nombre,items,_modo);
    };
    rd.readAsText(file,'utf-8');
  }
}

function bcShowProvLoading(nombre){
  var el=document.getElementById('bcProvsList');
  if(!el) return;
  // Limpiar previo si existe (evita duplicados)
  var prev=document.getElementById('bcload-'+nombre);
  if(prev)prev.parentNode.removeChild(prev);
  var sp=document.createElement('span');
  sp.id='bcload-'+nombre;
  sp.style.cssText='font-size:.72rem;color:var(--tx3);display:inline-flex;align-items:center;gap:.3rem';
  sp.innerHTML='<div class="spin" style="width:12px;height:12px;border-width:2px"></div> '+nombre+'...';
  el.appendChild(sp);
}

// Fix #10: helper para limpiar el spinner si la carga falla
function _bcLimpiarLoading(nombre){
  var loadEl=document.getElementById('bcload-'+nombre);
  if(loadEl&&loadEl.parentNode)loadEl.parentNode.removeChild(loadEl);
}

// Clave de código normalizada (para asociar entre listas: "132827-1 " -> "132827-1")
function _bcCodKey(c){ return String(c==null?'':c).trim().toUpperCase().replace(/\s+/g,''); }
// modo: 'reemplazar' (default) | 'sumar' (varias listas -> une+actualiza) | 'precios' (solo pisa precios por código, NO agrega nuevos)
function bcGuardarProveedor(nombre, items, modo, _forzado){
  var loadEl=document.getElementById('bcload-'+nombre);
  if(loadEl) loadEl.parentNode.removeChild(loadEl);
  modo = modo || 'reemplazar';
  if(items && items.length) _bcGuardarDeshacer([nombre], modo==='precios'?'cargar precios bajos':modo==='sumar'?'sumar una lista':'reemplazar la lista');
  var existentes = bcProveedores[nombre] || [];

  if(modo==='precios'){
    if(!existentes.length){ toast('Primero cargá la lista de STOCK de '+nombre+', después los precios bajos','twarn',6000); bcRenderProvsList(); return; }
    if(!items.length){ toast(nombre+': no se detectaron precios en ese archivo (¿la columna de precio tiene otro encabezado?)','twarn',6000); return; }
    // Código "flexible": sin guiones/espacios ni ceros a la izquierda, para tolerar diferencias de formato
    // entre el Excel de precios y el PDF de stock (ej "001234" vs "1234", "AT-1234" vs "AT1234").
    var _codLoose=function(c){ c=_bcCodKey(c); return c.replace(/[^A-Z0-9]/g,'').replace(/^0+/,''); };
    var mapCod={}, mapCodL={}, mapNom={}, conPrecio=0;
    items.forEach(function(it){
      if(it.precio_usd==null) return; conPrecio++;
      var c=_bcCodKey(it.codigo);
      if(c){ mapCod[c]=it.precio_usd; var cl=_codLoose(it.codigo); if(cl && mapCodL[cl]==null) mapCodL[cl]=it.precio_usd; }
      var n=bcNorm(it.nombre_proveedor||it.nombre_norm||''); if(n && mapNom[n]==null) mapNom[n]=it.precio_usd;
    });
    var upd=0, porCod=0, porNom=0, _cambiados=[];
    existentes.forEach(function(it, _ii){
      var c=_bcCodKey(it.codigo), p=null;
      if(c && mapCod.hasOwnProperty(c)){ p=mapCod[c]; porCod++; }
      else {
        var cl=_codLoose(it.codigo);
        if(cl && mapCodL.hasOwnProperty(cl)){ p=mapCodL[cl]; porCod++; }
        else { var n=bcNorm(it.nombre_proveedor||it.nombre_norm||''); if(n && mapNom.hasOwnProperty(n)){ p=mapNom[n]; porNom++; } }
      }
      if(p!=null){ if(it._precioOriginal==null && Math.abs(p-(it.precio_usd||0))>=0.01) it._precioOriginal=it.precio_usd; it.precio_usd=p; it._precioBajo=true; upd++; _cambiados.push(_ii); }
    });
    bcProveedores[nombre]=existentes;
    _bcPedidoSyncPrecios(nombre, _cambiados);
    if(upd===0){
      try{
        console.warn('[precios bajos] '+nombre+': leí '+conPrecio+' precios del Excel pero 0 coincidieron con el stock cargado.',
          '\nCódigos Excel (muestra):', Object.keys(mapCod).slice(0,10),
          '\nCódigos stock (muestra):', existentes.slice(0,10).map(function(x){return _bcCodKey(x.codigo);}));
      }catch(e){}
      toast(nombre+': leí '+conPrecio+' precios del Excel, pero NINGÚN código coincide con el stock. ¿Es el mismo proveedor y los mismos códigos? (detalle en consola F12)','terr',8000);
    } else {
      toast(nombre+': 💲 '+upd+' precios actualizados ('+porCod+' x código, '+porNom+' x nombre)','tok',5000);
    }

  } else if(modo==='sumar' && existentes.length){
    if(!items.length){ toast(nombre+': 0 productos en esa lista','twarn'); return; }
    var idx={};
    existentes.forEach(function(it,i){ var k=_bcCodKey(it.codigo)||('n:'+bcNorm(it.nombre_proveedor||it.nombre_norm||'')); if(k)idx[k]=i; });
    var add=0, upd2=0, _camb2=[];
    items.forEach(function(it){
      var k=_bcCodKey(it.codigo)||('n:'+bcNorm(it.nombre_proveedor||it.nombre_norm||''));
      if(k && idx.hasOwnProperty(k)){
        // 2026-12-23: el renglón toma el precio y la oferta de la lista NUEVA (antes quedaban "🔥 oferta" / "orig" de la anterior)
        var ex=existentes[idx[k]]; ex.precio_usd=it.precio_usd;
        ['oferta','precio_lista','_precioBajo','_precioOriginal'].forEach(function(f){ if(it[f]!=null) ex[f]=it[f]; else delete ex[f]; });
        if(it.estoque!=null) ex.estoque=it.estoque;
        upd2++; _camb2.push(idx[k]);
      }
      else { existentes.push(it); if(k)idx[k]=existentes.length-1; add++; }
    });
    bcProveedores[nombre]=existentes;
    _bcPedidoSyncPrecios(nombre, _camb2);
    toast(nombre+': +'+add+' nuevos · '+upd2+' actualizados ('+existentes.length+' total)','tok');

  } else {
    if(!items.length){ toast(nombre+': 0 productos detectados','twarn'); draftSave(); bcRenderProvsList(); return; }
    // 🛠️ 2026-08 AUDITORÍA: al REEMPLAZAR la lista, las claves del pedido ('l'+índice)
    // seguían apuntando a las posiciones VIEJAS → la cantidad quedaba pegada a OTRO producto
    // y al confirmar se sumaba en_viaje al producto equivocado (invisible: el nombre/precio
    // mostrados eran los copiados en la línea). Ahora cada línea del pedido se remapea a su
    // nueva posición (por código, si no por nombre); lo que no está en la lista nueva se quita con aviso.
    var _viejaLista=bcProveedores[nombre]||[];
    var _pedidoViejo=(bcPedidos[nombre]&&bcPedidos[nombre].items)||{};
    var _idxNueva={};
    items.forEach(function(it,i){
      var kk=_bcCodKey(it.codigo)||''; if(kk && !(kk in _idxNueva)) _idxNueva[kk]=i;
      var kn='n:'+bcNorm(it.nombre_proveedor||it.nombre_norm||''); if(kn!=='n:' && !(kn in _idxNueva)) _idxNueva[kn]=i;
    });
    var _nuevoItems={}, _perdidos=0, _perdNom=[];
    Object.keys(_pedidoViejo).forEach(function(kk){
      var ln=_pedidoViejo[kk]; if(!ln || !ln.qty) return;
      var provItViejo=null;
      if(kk.charAt(0)==='l'){ var oi=parseInt(kk.slice(1)); if(!isNaN(oi)) provItViejo=_viejaLista[oi]||null;
        // 2026-12-23: el índice viejo tiene que seguir siendo el mismo producto (si no, se buscaba por el código de otro)
        if(provItViejo && ln.nombre && bcNorm(provItViejo.nombre_proveedor||provItViejo.nombre_norm||'')!==bcNorm(ln.nombre)) provItViejo=_viejaLista.find(function(x){ return x && bcNorm(x.nombre_proveedor||x.nombre_norm||'')===bcNorm(ln.nombre); })||null; }
      var ni;
      if(provItViejo){
        var kc=_bcCodKey(provItViejo.codigo)||'';
        if(kc && _idxNueva.hasOwnProperty(kc)) ni=_idxNueva[kc];
        if(ni===undefined){ var kn1='n:'+bcNorm(provItViejo.nombre_proveedor||provItViejo.nombre_norm||''); if(_idxNueva.hasOwnProperty(kn1)) ni=_idxNueva[kn1]; }
      }
      if(ni===undefined && ln.nombre){ var kn2='n:'+bcNorm(ln.nombre); if(_idxNueva.hasOwnProperty(kn2)) ni=_idxNueva[kn2]; }
      if(ni===undefined){ _perdidos++; _perdNom.push((ln.nombre||'?')+' ×'+ln.qty); return; }
      var nit=items[ni];
      // 2026-12-23: el renglón toma el NOMBRE de la lista nueva (con el viejo, la confirmación macheaba por un nombre que ya no
      // está y perdía los macheos guardados por código); si dos renglones viejos caen en el mismo, se suman (antes se pisaban)
      var _prev=_nuevoItems['l'+ni];
      _nuevoItems['l'+ni]={nombre:(typeof bcTitleCase==='function'?bcTitleCase(nit.nombre_proveedor||ln.nombre||''):(nit.nombre_proveedor||ln.nombre)), precio:(nit.precio_usd!=null?nit.precio_usd:ln.precio), qty:ln.qty+(_prev?_prev.qty:0), key:'l'+ni, codigo:nit.codigo||ln.codigo||''};
    });
    // 2026-12-23: si al reemplazar la lista se caen líneas del pedido, se pregunta ANTES (antes se perdían con un aviso al pie)
    if(_perdidos && !_forzado && typeof bellConfirm==='function'){
      var _ej=_perdNom.slice(0,6).map(function(s){ return '• '+String(s).replace(/[<>&]/g,''); }).join('\n')+(_perdNom.length>6?'\n… y '+(_perdNom.length-6)+' más':'');
      bellConfirm('⚠️ La lista nueva de '+nombre+' REEMPLAZA a la que estaba, y '+_perdidos+' producto'+(_perdidos===1?'':'s')+' del pedido no '+(_perdidos===1?'está':'están')+' en ella: se '+(_perdidos===1?'quitaría':'quitarían')+' del pedido.\n\n'+_ej+'\n\nSi solo querés agregar o actualizar precios, cancelá y tildá «Sumar» antes de cargar.\n\n¿Reemplazar igual?',
        function(){ bcGuardarProveedor(nombre, items, modo, true); var _t=document.getElementById('bcTexto'); if(_t) _t.value=''; },
        function(){ toast('No se cambió nada: la lista y el pedido de '+nombre+' quedaron como estaban','tok',4000); if(typeof _bcLimpiarLoading==='function') _bcLimpiarLoading(nombre); });
      return 'pregunta';
    }
    bcProveedores[nombre]=items;
    if(bcPedidos[nombre]) bcPedidos[nombre].items=_nuevoItems;
    else if(Object.keys(_nuevoItems).length) bcPedidos[nombre]={items:_nuevoItems};
    toast(nombre+': '+items.length+' productos cargados'+(_perdidos?' · ⚠️ '+_perdidos+' línea(s) del pedido quitada(s): no están en la lista nueva':''),'tok');
  }

  if(!bcPedidos[nombre]) bcPedidos[nombre]={items:{}};
  // 🛠️ 2026-08 AUDITORÍA: contador de versión de lista — las cachés que firmaban solo por
  // cantidad de ítems no se invalidaban al re-subir una lista con la MISMA cantidad.
  window._bcListaVer=window._bcListaVer||{};
  window._bcListaVer[nombre]=(window._bcListaVer[nombre]||0)+1;
  bcMatchCache=null;
  // MEJORA (2026-05-12): invalidar cache de búsqueda
  _bcResetFindCache();
  draftSave();
  bcRenderProvsList();
  bcRenderMain();
  if(typeof bcWarmMatchCache==='function') bcWarmMatchCache();
  if(typeof bcPreciosCompararYGuardar==='function') bcPreciosCompararYGuardar(nombre, bcProveedores[nombre]);
}

// 2026-12-23: cuando una carga cambia el precio de renglones de la lista ("Sumar", "Precios bajos", lista propia), el pedido
// armado toma el precio nuevo (antes el pedido y la confirmación seguían con el viejo hasta tocar la cantidad).
function _bcPedidoSyncPrecios(prov, idxs){
  var ped=bcPedidos[prov]&&bcPedidos[prov].items, lista=bcProveedores[prov]||[], n=0;
  if(!ped || !idxs || !idxs.length) return 0;
  idxs.forEach(function(i){ var ln=ped['l'+i], it=lista[i]; if(ln && it && it.precio_usd!=null && Math.abs((ln.precio||0)-it.precio_usd)>=0.005){ ln.precio=it.precio_usd; n++; } });
  if(n) toast(prov+': '+n+' producto'+(n===1?'':'s')+' del pedido '+(n===1?'tomó':'tomaron')+' el precio nuevo','tok',4500);
  return n;
}

// MEJORA 2026-06: histórico de precios — comparar precio actual vs última lista del proveedor
function bcPreciosCompararYGuardar(nombre, items){
  if(typeof apiGet!=='function') return;
  window._bcPrecioPrev = window._bcPrecioPrev || {};
  apiGet('precios_historico','select=producto_norm,precio,fecha&proveedor=eq.'+encodeURIComponent(nombre)+'&order=fecha.desc&limit=3000').then(function(rows){
    var prev={};
    (rows||[]).forEach(function(r){ if(!prev.hasOwnProperty(r.producto_norm)) prev[r.producto_norm]=Number(r.precio); });
    window._bcPrecioPrev[nombre]=prev;
    // re-render para mostrar ▲/▼ si estás viendo esta lista
    if(bcCurrentTab==='lista' && bcCurrentProv===nombre){ try{ bcRenderListaCompleta(nombre); }catch(e){} }
    // guardar precios actuales (append) para la próxima comparación
    var payload=(items||[]).map(function(it){
      return { proveedor:nombre, producto_norm:bcNorm(it.nombre_proveedor||''), nombre_proveedor:(it.nombre_proveedor||''), precio:it.precio_usd };
    }).filter(function(x){
      if(!x.producto_norm) return false;
      var pv=prev[x.producto_norm];
      // guardar solo si es nuevo o cambió el precio (evita inflar la tabla y truncar el histórico)
      return (pv==null) || (Number(pv)!==Number(x.precio));
    });
    if(payload.length && typeof apiPost==='function'){ apiPost('precios_historico', payload).catch(function(){}); }
  }).catch(function(){});
}
function _bcPriceDeltaTag(nombre,it){
  try{
    var prev=(window._bcPrecioPrev&&window._bcPrecioPrev[nombre])?window._bcPrecioPrev[nombre][bcNorm(it.nombre_proveedor||'')]:undefined;
    if(prev==null||it.precio_usd==null) return '';
    var d=it.precio_usd-prev;
    if(Math.abs(d)<0.01) return '';
    var up=d>0;
    return '<div style="font-size:.54rem;font-weight:600;color:'+(up?'#ef4444':'#22c55e')+'" title="Precio anterior: u$d '+prev.toFixed(2)+'">'+(up?'▲ +':'▼ ')+d.toFixed(2)+'</div>';
  }catch(e){ return ''; }
}
// Muestra debajo del precio: si es un precio bajo aplicado (Ataccado), el precio ORIGINAL en verde
// (tachado). Si no, cae al chip de variación normal (▲/▼ vs lista anterior).
function _bcPrecioBajoTag(nombre,it){
  try{
    // 🔥 Oferta del proveedor (STAR: "~$35.50~ ➡️ 🔥$30.90🔥"): mismo efecto visual que el precio bajo de ATACADO
    if(it && it.oferta && it.precio_lista!=null && Number(it.precio_lista)>Number(it.precio_usd||0)+0.009){
      var _pct=Math.round((1-Number(it.precio_usd||0)/Number(it.precio_lista))*100);
      return '<div style="font-size:.56rem;font-weight:600;color:#22c55e" title="Precio en oferta del proveedor (lista u$d '+Number(it.precio_lista).toFixed(2)+')">🔥 oferta <span style="text-decoration:line-through;opacity:.85">u$d '+Number(it.precio_lista).toFixed(2)+'</span>'+(_pct>0?' −'+_pct+'%':'')+'</div>';
    }
    if(it && it._precioBajo && it._precioOriginal!=null && Math.abs(Number(it._precioOriginal)-Number(it.precio_usd||0))>=0.01){
      return '<div style="font-size:.56rem;font-weight:600;color:#22c55e" title="Precio original de la lista de stock">orig <span style="text-decoration:line-through;opacity:.85">u$d '+Number(it._precioOriginal).toFixed(2)+'</span></div>';
    }
  }catch(e){}
  return _bcPriceDeltaTag(nombre,it);
}

// ── PANELES COLAPSABLES DEL AYUDANTE (2026-07) ──────────────────────────
function bcPanelToggle(id){
  var body=document.getElementById('bcPanelBody-'+id);
  var chev=document.getElementById('bcPanelChev-'+id);
  if(!body) return;
  var panel=body.parentElement; while(panel && !(panel.className||'').match(/\bbc-panel\b/)) panel=panel.parentElement;
  var open=(body.style.display!=='none');
  body.style.display=open?'none':'';
  if(chev) chev.style.transform=open?'rotate(-90deg)':'';
  if(panel){ if(open) panel.classList.add('collapsed'); else panel.classList.remove('collapsed'); }
  try{ localStorage.setItem('bcPanel_'+id, open?'0':'1'); }catch(e){}
}
function _bcRestorePanels(){
  ['listas','manual','pedido'].forEach(function(id){
    var st=null; try{ st=localStorage.getItem('bcPanel_'+id); }catch(e){}
    if(st===null) return; // sin preferencia → dejar el default del HTML
    var body=document.getElementById('bcPanelBody-'+id);
    var chev=document.getElementById('bcPanelChev-'+id);
    if(!body) return;
    var panel=body.parentElement; while(panel && !(panel.className||'').match(/\bbc-panel\b/)) panel=panel.parentElement;
    var wantOpen=(st==='1');
    body.style.display=wantOpen?'':'none';
    if(chev) chev.style.transform=wantOpen?'':'rotate(-90deg)';
    if(panel){ if(wantOpen) panel.classList.remove('collapsed'); else panel.classList.add('collapsed'); }
  });
}
function _bcActualizarSubListas(){
  var sub=document.getElementById('bcPanelSub-listas'); if(!sub) return;
  var keys=Object.keys(bcProveedores||{});
  if(!keys.length){ sub.textContent='Ninguna cargada'; return; }
  var tot=keys.reduce(function(s,k){return s+((bcProveedores[k]||[]).length);},0);
  sub.textContent=keys.length+' lista'+(keys.length===1?'':'s')+' · '+tot+' producto'+(tot===1?'':'s');
}

function bcRenderProvsList(){
  var el=document.getElementById('bcProvsList');
  if(!el) return;
  _bcActualizarSubListas();
  if(!window._bcPanelsInit){ window._bcPanelsInit=1; try{_bcRestorePanels();}catch(e){} }
  var keys=Object.keys(bcProveedores);
  var _dz=window._bcDeshacer, _dzH='';
  if(_dz && (typeof activeDraftId==='undefined' || _dz.draft===activeDraftId) && Date.now()-_dz.ts<6*3600e3){
    var _min=Math.max(1,Math.round((Date.now()-_dz.ts)/60000));
 _dzH='<button onclick="bcDeshacerCarga()" title="Volver la lista y el pedido a como estaban" style="display:inline-flex;align-items:center;gap:.3rem;background:var(--sur2);border:1px dashed var(--yel);border-radius:20px;padding:.2rem .65rem;font-size:.68rem;color:var(--yel);cursor:pointer">↩ Deshacer «'+_admEsc(_dz.que)+'» <span style="color:var(--tx3)">(hace '+(_min<60?_min+' min':Math.round(_min/60)+' h')+')</span></button>';
  }
  var _nl=window._bcNoLeidosInfo;
  if(_nl && _nl.lineas && _nl.lineas.length) _dzH+='<button onclick="bcVerNoLeidos()" style="display:inline-flex;align-items:center;gap:.3rem;background:var(--sur2);border:1px dashed var(--red);border-radius:20px;padding:.2rem .65rem;font-size:.68rem;color:var(--red);cursor:pointer">⚠️ Ver no leídos ('+_nl.lineas.length+' de '+_admEsc(_nl.prov)+')</button>';
  if(!keys.length){
    el.innerHTML='<span style="font-size:.72rem;color:var(--tx3);font-style:italic">Ninguno todavia...</span>'+(_dzH?' '+_dzH:'');
    return;
  }
  el.innerHTML=_dzH+keys.map(function(k){
    var idx=keys.indexOf(k);
    return '<span style="display:inline-flex;align-items:center;gap:.35rem;background:var(--adim);border:1px solid var(--acc);border-radius:20px;padding:.2rem .6rem;font-size:.72rem">'+
      '<span style="color:var(--acc);font-weight:700">'+k+'</span>'+
      '<span style="color:var(--tx3)">'+bcProveedores[k].length+' prod</span>'+
      '<span data-del-prov="'+idx+'" style="cursor:pointer;color:var(--red);margin-left:.1rem;padding:.1rem .2rem;border-radius:3px" title="Eliminar lista">&#10006;</span>'+
    '</span>';
  }).join('');
  // Bind delete via delegation to avoid quote-escaping issues with prov names
  el.onclick=function(e){
    // Walk up to find data-del-prov (works without .closest())
    var t=e.target;
    while(t&&t!==el){
      if(t.dataset&&t.dataset.delProv!==undefined){
        var idx=parseInt(t.dataset.delProv);
        var k=Object.keys(bcProveedores)[idx];
        if(k) bcEliminarProv(k);
        return;
      }
      t=t.parentElement;
    }
  };
}

// 2026-12-23 (mejora): "↩ Deshacer" la última carga / borrado de lista. Antes de cambiar una lista se guarda cómo estaban la lista
// y el pedido de ese proveedor; un botón en la fila de proveedores los vuelve atrás (por si se cargó algo que no era).
function _bcGuardarDeshacer(provs, que){
  try{
    var snap={ts:Date.now(), que:que, draft:(typeof activeDraftId!=='undefined'?activeDraftId:''), provs:{}};
    provs.forEach(function(k){ snap.provs[k]={lista:bcProveedores[k]?JSON.parse(JSON.stringify(bcProveedores[k])):null, pedido:bcPedidos[k]?JSON.parse(JSON.stringify(bcPedidos[k])):null}; });
    window._bcDeshacer=snap;
  }catch(e){ console.warn('[bc] deshacer:',e); }
}
function bcDeshacerCarga(){
  var d=window._bcDeshacer;
  if(!d || (typeof activeDraftId!=='undefined' && d.draft!==activeDraftId)){ toast('No hay nada para deshacer en este borrador','twarn'); return; }
  var ks=Object.keys(d.provs);
  bellConfirm('¿Volver '+ks.join(', ')+' a como estaba antes de «'+d.que+'»?\n\nSe recupera la lista y el pedido de ese momento.', function(){
    window._bcListaVer=window._bcListaVer||{};
    ks.forEach(function(k){
      var x=d.provs[k];
      if(x.lista) bcProveedores[k]=x.lista; else delete bcProveedores[k];
      if(x.pedido) bcPedidos[k]=x.pedido; else delete bcPedidos[k];
      window._bcListaVer[k]=(window._bcListaVer[k]||0)+1;
    });
    window._bcDeshacer=null;
    bcMatchCache=null; _bcResetFindCache();
    draftSave(); bcRenderProvsList(); try{ bcRenderMain(); }catch(e){} try{ bcRenderPedidos(); }catch(e){} try{ bcRenderFloating(); }catch(e){}
    if(typeof bcWarmMatchCache==='function') bcWarmMatchCache();
    toast('↩ Listo: '+ks.join(', ')+' quedó como antes de «'+d.que+'»','tok',5000);
  });
}
function bcEliminarProv(nombre){
  // 2026-12-23: decir qué se pierde del pedido (antes se borraba sin avisar)
  var _its=Object.values((bcPedidos[nombre]&&bcPedidos[nombre].items)||{}).filter(function(i){ return i&&i.qty>0; });
  var _u=_its.reduce(function(a,i){ return a+i.qty; },0), _t=_its.reduce(function(a,i){ return a+(+i.precio||0)*i.qty; },0);
  bellConfirm('¿Eliminar la lista de "'+nombre+'"?'+(_its.length?'\n\n⚠️ También se borra su PEDIDO armado: '+_its.length+' producto'+(_its.length===1?'':'s')+', '+_u+' u., u$d '+_t.toFixed(2)+'.':'')+'\n\n(Se puede deshacer con «↩ Deshacer».)', function(){
  _bcGuardarDeshacer([nombre], 'eliminar la lista de '+nombre);
  window._bcListaVer=window._bcListaVer||{}; window._bcListaVer[nombre]=(window._bcListaVer[nombre]||0)+1;
  delete bcProveedores[nombre];
  delete bcPedidos[nombre];
  bcMatchCache=null;
  bcRenderProvsList();
  bcRenderMain();
  bcRenderPedidos();
  bcRenderFloating();
  if(typeof draftSave==='function') draftSave();
  });
}

function bcLimpiarTodo(){
  bellConfirm('Limpiar TODAS las listas cargadas? Se perderan los pedidos armados.\n\n(Se puede deshacer con «↩ Deshacer».)', function(){
  _bcGuardarDeshacer(Object.keys(bcProveedores).concat(Object.keys(bcPedidos).filter(function(k){ return !bcProveedores[k]; })), 'limpiar todas las listas');
  bcProveedores={};bcPedidos={};bcMatchCache=null;
  bcRenderProvsList();
  var mv=document.getElementById('bcMainView');
  if(mv) mv.style.display='none';
  var fb=document.getElementById('bcFloatingBar');
  if(fb) fb.style.display='none';
  var pw=document.getElementById('bcPedidosWrap');
  if(pw) pw.innerHTML='';
  if(typeof draftSave==='function') draftSave();
  });
}

// ── RENDER PRINCIPAL ────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════
// 🧠 MOTOR DE REPOSICIÓN INTELIGENTE — "Qué conviene pedir"
// Cruza ventas reales + stock + en viaje + reserva para priorizar la compra.
// ═══════════════════════════════════════════════════════════════════
var _bcRepo={ventana:30,diasObj:60,filtro:'pedir',q:'',abierto:false};

function _bcFmtU(n){ n=Math.round((n||0)*100)/100; return 'u$d '+n.toLocaleString('es-AR'); }

// Carga ventas de los últimos ~95 días y las agrega por producto (u30/u60/u90 + última)
function _bcCargarVentasRepo(cb){
  var ahora=Date.now();
  if(window._bcVentasAgg && window._bcVentasAggTs && (ahora-window._bcVentasAggTs<10*60*1000)){ if(cb)cb(); return; }
  // 2026-12-23: los pedidos que llegan mientras carga se encolan (antes se perdían: "Analizando…" quedaba colgado) y, si la
  // consulta falla, queda una memoria vacía por 2 minutos (antes las pantallas volvían a pedir sin parar mientras no hubiera red)
  window._bcVentasCbs=window._bcVentasCbs||[];
  if(cb) window._bcVentasCbs.push(cb);
  if(window._bcVentasLoading) return;
  window._bcVentasLoading=true;
  var desde=new Date(Date.now()-95*24*3600*1000).toISOString();
  var fin=function(){ window._bcVentasLoading=false; var q=window._bcVentasCbs||[]; window._bcVentasCbs=[]; q.forEach(function(f){ try{ f(); }catch(e){ console.error('[bc repo ventas cb]',e); } }); };
  // 2026-12-23: misma cuenta que Reportes › Qué comprar: lo vendido dentro de combos cuenta para cada perfume del combo, y un
  // decant consume 5 ml del frasco (antes los combos no contaban y cada decant contaba como un frasco entero)
  Promise.all([
    apiGet('ventas','select=producto_id,combo_id,cantidad,segmento,created_at,estado&created_at=gte.'+encodeURIComponent(desde)+'&limit=20000'),
    apiGet('combos','select=id,combo_items(producto_id,cantidad,es_decan)&limit=2000').catch(function(){ return []; })
  ]).then(function(r){
    var rows=r[0], combos={}, mlDe={}, agg={}, now=Date.now();
    if(!Array.isArray(rows)) throw new Error('respuesta inválida de ventas');
    (Array.isArray(r[1])?r[1]:[]).forEach(function(c){ combos[c.id]=c.combo_items||[]; });
    (prods||[]).forEach(function(p){ mlDe[p.id]=parseFloat(p.ml)||100; });
    var sumar=function(pid, q, created){
      if(!pid || !(q>0)) return;
      var dias=(now-new Date(created).getTime())/86400000;
      var a=agg[pid]||(agg[pid]={u30:0,u60:0,u90:0,ultima:9999});
      if(dias<=90)a.u90+=q;
      if(dias<=60)a.u60+=q;
      if(dias<=30)a.u30+=q;
      if(dias<a.ultima)a.ultima=dias;
    };
    rows.forEach(function(v){
      if(v.estado!=='confirmada' && v.estado!=='archivada_periodo') return;   // 2026-12-19: solo ventas vigentes
      var q=parseFloat(v.cantidad)||0; if(q<=0) return;
      var seg=String(v.segmento||'').toLowerCase();
      if(v.producto_id){
        if(seg==='decan') q=q*5/(mlDe[v.producto_id]||100);
        sumar(v.producto_id, q, v.created_at); return;
      }
      if(v.combo_id!=null){ (combos[v.combo_id]||[]).forEach(function(ci){ if(!ci||!ci.producto_id) return; var qq=q*(parseInt(ci.cantidad)||1); if(ci.es_decan) qq=qq*5/(mlDe[ci.producto_id]||100); sumar(ci.producto_id, qq, v.created_at); }); }
    });
    window._bcVentasAgg=agg; window._bcVentasAggTs=Date.now();
    fin();
  }).catch(function(e){
    console.error('[bc repo ventas]',e);
    // se deja una memoria vacía que vence en 2 minutos: las pantallas siguen (sin ventas) y no vuelven a pedir sin parar
    if(!window._bcVentasAgg){ window._bcVentasAgg={}; window._bcVentasAggTs=Date.now()-8*60*1000; }
    if(typeof toast==='function') toast('No se pudieron leer las ventas: Reposición y el plan quedan sin datos de venta. Probá de nuevo en un rato.','terr',7000);
    fin();
  });
}

// Calcula métricas de reposición para TODOS los productos activos
function _bcCalcReposicion(){
  var agg=window._bcVentasAgg||{};
  var vent=parseInt(_bcRepo.ventana)||30;
  var diasObj=Math.max(7, parseInt(_bcRepo.diasObj)||60);
  var out=[];
  var _ya={}; try{ _ya=_bcYaPedidoPorProd(); }catch(e){}   // 2026-12-23: lo ya cargado en los pedidos del borrador se descuenta
  (prods||[]).forEach(function(p){
    if(p.activo===false) return;
    var a=agg[p.id]||{u30:0,u60:0,u90:0,ultima:9999};
    var uVent = vent===30?a.u30:(vent===60?a.u60:a.u90);
    var velDia = uVent/vent;
    var stock=p.stock_actual||0, reserva=p.reserva||0, viaje=p.en_viaje||0;
    // 2026-12-23: un producto agotado no vende porque no hay, no porque no salga: se toma el mejor ritmo de las tres ventanas
    // (antes, agotado hace más de 30 días quedaba "dormido" y desaparecía justo lo que más urge comprar)
    if(stock<=0) velDia=Math.max(velDia, a.u30/30, a.u60/60, a.u90/90);
    var velMes = velDia*30;
    // 2026-12-23: stock_actual YA es lo disponible (apartar hace stock −N / reserva +N): antes se restaba la reserva otra vez
    // y se sugería comprar de más en cada producto con pedidos apartados
    var libre=stock;
    var dispFut=stock+viaje;
    var cobViaje = velDia>0 ? (dispFut/velDia) : (dispFut>0?9999:0);
    var cobActual = velDia>0 ? (libre/velDia) : (libre>0?9999:0);
    var objU = Math.ceil(velDia*diasObj);
    var yaPed = _ya[p.id]||0;
    var sugerido = Math.max(0, objU - dispFut - yaPed);
    var r=calcP(p);
    // tendencia: comparar últimos 30d vs 30-60d
    var prev=a.u60-a.u30, tend=0;
    if(a.u30>=2 && prev>=1){ if(a.u30>prev*1.3)tend=1; else if(a.u30<prev*0.6)tend=-1; }
    else if(a.u30>=3 && prev===0) tend=1;
    // nuevo que ya pega: ingresó hace poco y vende
    var nuevoPega=false;
    if(p.ultimo_ingreso_at){
      var diasIng=(Date.now()-new Date(p.ultimo_ingreso_at).getTime())/86400000;
      if(diasIng<=40 && velMes>=3) nuevoPega=true;
    }
    var esperando = reserva>0 && stock<=0; // todo lo que queda está apartado para clientes
    var margenAlto = r.rM>=35;
    // categoría de urgencia
    var cat;
    if(velMes<0.5){ cat='dormido'; }
    else if(dispFut<=0){ cat='quiebre'; }
    else if(cobViaje<10){ cat='quiebre'; }
    else if(cobViaje<diasObj){ cat='reponer'; }
    else { cat='aire'; }
    out.push({p:p,velMes:velMes,velDia:velDia,libre:libre,stock:stock,viaje:viaje,reserva:reserva,
      dispFut:dispFut,cobViaje:cobViaje,cobActual:cobActual,sugerido:sugerido,cat:cat,tend:tend,
      costoU:r.ct,rM:r.rM,nuevoPega:nuevoPega,esperando:esperando,margenAlto:margenAlto,ultimaVenta:a.ultima,yaPed:yaPed});
  });
  var rank={quiebre:0,reponer:1,aire:2,dormido:3};
  out.sort(function(x,y){
    if(rank[x.cat]!==rank[y.cat]) return rank[x.cat]-rank[y.cat];
    if(y.velMes!==x.velMes) return y.velMes-x.velMes;
    return x.cobViaje-y.cobViaje;
  });
  return out;
}

// 🤖 GENERADOR DE PEDIDO AUTOMÁTICO (2026-07) — con presupuesto, reparto proporcional
// a las ventas, modo por categorías y cantidades/precios editables.
// cacheOnly=true → NO hace matching difuso (usa solo lo ya cacheado por bcWarmMatchCache).
// Así con miles de items no congela: el warm corre troceado en segundo plano y el índice se llena solo.
function _bcIndiceProveedores(cacheOnly){
  var idx={};
  Object.keys(bcProveedores||{}).forEach(function(prov){
    (bcProveedores[prov]||[]).forEach(function(it,i){
      var m;
      if(cacheOnly && it && it._propio && it.producto_id){ m=_bcProdGet(it.producto_id); }   // 2026-12-23: la lista propia (SUPREME) también cuenta
      else if(cacheOnly){
        var nm=(typeof _bcMK==='function')?_bcMK(it):bcNorm(it.nombre_norm||it.nombre_proveedor||''); if(!nm) return;
        if(typeof bcManualMatches!=='undefined' && bcManualMatches[nm]===-1) return;
        var cid;
        if(typeof bcManualMatches!=='undefined' && bcManualMatches[nm]) cid=bcManualMatches[nm];
        else if(window._bcFindCache && window._bcFindCache.hasOwnProperty(_bcFindKey(it))) cid=window._bcFindCache[_bcFindKey(it)];
        else return; // aún no cacheado → se completará cuando termine el warm
        m = (cid==null)?null:(prods||[]).find(function(p){return p.id===cid;});
      } else {
        m=bcFindInProds(it);
      }
      // 2026-12-23: un renglón sin precio (0) no es una opción de compra: antes podía ganar como "el más barato" y entrar a u$d 0
      if(m && m.id && (+it.precio_usd||0)>0){ (idx[m.id]=idx[m.id]||[]).push({prov:prov, idx:i, precio:+it.precio_usd, nombreProv:it.nombre_proveedor||''}); }
    });
  });
  return idx;
}
// Índice producto→proveedores cacheado por firma. Usa cacheOnly (no bloquea) y se recomputa
// cuando termina el warm (para completarse) o cambian las listas.
function _bcGetProvIdxCached(){
  // 2026-12-23: la firma lleva la versión de cada lista y de los macheos / precios (antes, con la misma cantidad de renglones, quedaba
  // el índice viejo: "más barato" con precios viejos y "Agregar" a una posición que ya era otro producto)
  var sig=Object.keys(bcProveedores||{}).map(function(k){return k+':'+((bcProveedores[k]||[]).length)+':'+((window._bcListaVer||{})[k]||0);}).join('|')+'|'+(window._bcFindCacheReady?'R':'r')+'|'+(window._bcDatosVer||0);
  if(window._bcRepoProvIdxSig===sig && window._bcRepoProvIdx) return window._bcRepoProvIdx;
  window._bcRepoProvIdx=_bcIndiceProveedores(true);
  window._bcRepoProvIdxSig=sig;
  return window._bcRepoProvIdx;
}
// 2026-12-23: el renglón al que apunta una opción del plan / Reposición ({prov, idx, nombreProv}). Si la lista cambió desde
// que se armó (otra lista, otro borrador), el índice puede ser OTRO producto: se valida por nombre y si no, se busca.
function _bcItDeOp(op){
  if(!op) return null;
  var lista=bcProveedores[op.prov]||[], it=lista[op.idx];
  if(it && (!op.nombreProv || it.nombre_proveedor===op.nombreProv)) return {it:it, idx:op.idx};
  if(!op.nombreProv) return null;
  for(var i=0;i<lista.length;i++){ if(lista[i] && lista[i].nombre_proveedor===op.nombreProv) return {it:lista[i], idx:i}; }
  return null;
}
// Carga en tanda (plan, Reposición, sugerencias): sin avisos de repetido uno por uno y un solo redibujo. fn(cargar) recibe
// cargar(op, qty, precio) → 'ok' | 'ya' (ya estaba con esa cantidad o más: se deja) | 'nf' (el renglón ya no está en la lista).
// El precio va a la línea del pedido, no se le pisa a la lista.
function _bcCargarTanda(fn){
  var r={ok:0, ya:0, nf:0};
  window._bcSuppressDup=true; window._bcBulk=true; window._bcBulkSucio=false;
  try{
    fn(function(op, qty, precio){
      var x=_bcItDeOp(op); if(!x){ r.nf++; return 'nf'; }
      qty=Math.max(0, parseInt(qty)||0); if(!qty) return 'ya';
      var ped=bcPedidos[op.prov]&&bcPedidos[op.prov].items, ln=ped&&ped['l'+x.idx];
      if(ln && (ln.qty||0)>=qty){ r.ya++; return 'ya'; }
      var pr=(precio!=null && +precio>0)?+precio:(+x.it.precio_usd||0);
      bcToggleLista(op.prov, x.idx, qty, bcTitleCase(x.it.nombre_proveedor||''), pr); r.ok++; return 'ok';
    });
  } finally {
    window._bcSuppressDup=false; window._bcBulk=false;
    if(window._bcBulkSucio){ try{ bcRenderFloating(); }catch(e){} try{ bcRenderPedidos(); }catch(e){} }
  }
  r.txt=(r.ya?' · '+r.ya+' ya estaban en el pedido con esa cantidad o más (se dejaron)':'')+(r.nf?' · ⚠️ '+r.nf+' ya no están en la lista (cambió desde que se armó el plan)':'');
  return r;
}
// Agregar al pedido, desde Reposición, la cantidad sugerida al proveedor MÁS BARATO que lo tenga.
function _bcRepoAgregar(prodId, sug){
  var idx=_bcGetProvIdxCached()||{};
  var provs=(idx[prodId]||[]).slice().sort(function(a,b){return (a.precio||1e9)-(b.precio||1e9);});
  if(!provs.length){ if(typeof toast==='function')toast('Ese producto no está en tus listas de proveedor cargadas','twarn'); return; }
  var best=provs[0];
  var cant=Math.max(1, parseInt(sug)||1);
  var x=_bcItDeOp(best); if(!x){ toast('La lista de '+best.prov+' cambió: volvé a abrir Reposición','twarn'); return; }
  bcToggleLista(best.prov, x.idx, cant, bcTitleCase(x.it.nombre_proveedor||''), best.precio||0);
  if(typeof toast==='function') toast('➕ '+cant+'u agregadas a '+best.prov+' (el más barato)','tok');
}
// Agrega TODO lo urgente (quiebre + reponer) al proveedor más barato de cada uno, de una.
function _bcRepoAgregarTodo(){
  if(!Object.keys(bcProveedores||{}).length){ if(typeof toast==='function')toast('Primero cargá al menos una lista de proveedor','twarn'); return; }
  var all=_bcCalcReposicion();
  var idx=_bcGetProvIdxCached();
  var pedir=all.filter(function(x){return (x.cat==='quiebre'||x.cat==='reponer')&&x.sugerido>0;});
  if(!pedir.length){ if(typeof toast==='function')toast('No hay productos urgentes para agregar 🙌','tok'); return; }
  var conLista=pedir.filter(function(x){return (idx[x.p.id]||[]).length>0;});
  var sinLista=pedir.length-conLista.length;
  if(!conLista.length){ if(typeof toast==='function')toast('Ninguno de los '+pedir.length+' urgentes está en tus listas de proveedor','twarn'); return; }
  var invU=conLista.reduce(function(s,x){var b=(idx[x.p.id]||[]).slice().sort(function(a,c){return (a.precio||1e9)-(c.precio||1e9);})[0]; return s+(b?(b.precio||0):0)*x.sugerido;},0);
  bellConfirm('Agregar '+conLista.length+' producto(s) al pedido, cada uno del proveedor más barato?\n\nInversión aprox: '+_bcFmtU(invU)+(sinLista?('\n\n('+sinLista+' urgentes NO están en tus listas y quedan afuera)'):''), function(){
  var _r=_bcCargarTanda(function(cargar){
    conLista.forEach(function(x){
      var best=(idx[x.p.id]||[]).slice().sort(function(a,b){return (a.precio||1e9)-(b.precio||1e9);})[0];
      if(best) cargar(best, x.sugerido, best.precio||0);
    });
  });
  if(typeof toast==='function') toast('✅ '+_r.ok+' productos agregados al pedido (más barato c/u)'+(sinLista?' · '+sinLista+' quedaron afuera (no están en tus listas)':'')+_r.txt,'tok',6000);
  bcRenderReposicion();
  });
}
// 📋 Copiar la lista de compra sugerida como texto (para mandársela a un proveedor o guardarla).
function _bcRepoCopiarLista(){
  var all=_bcCalcReposicion();
  var idx=_bcGetProvIdxCached();
  var pedir=all.filter(function(x){return (x.cat==='quiebre'||x.cat==='reponer')&&x.sugerido>0;});
  if(!pedir.length){ if(typeof toast==='function')toast('No hay productos urgentes para listar','tok'); return; }
  var lines=['🛒 Lista de compra sugerida — Distribuidora Belle']; var total=0;
  pedir.forEach(function(x){
    var provs=(idx[x.p.id]||[]).slice().sort(function(a,b){return (a.precio||1e9)-(b.precio||1e9);});
    var nom=String(x.p.nombre||'').replace(/\s+/g,' ').trim()+_bcSufMl(x.p);
    if(provs.length){ var b=provs[0]; total+=(b.precio||0)*x.sugerido; lines.push('• '+nom+' — '+x.sugerido+'u — '+b.prov+' (u$d '+(b.precio||0)+' c/u)'); }
    else { lines.push('• '+nom+' — '+x.sugerido+'u — (buscar proveedor)'); }
  });
  lines.push(''); lines.push('TOTAL aprox: u$d '+total.toFixed(2)+' · '+pedir.length+' productos');
  var txt=lines.join('\n');
  if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(txt).then(function(){ if(typeof toast==='function')toast('📋 Lista copiada','tok'); }).catch(function(){ _bcShowTextoModal('Lista de compra',txt); }); }
  else { _bcShowTextoModal('Lista de compra',txt); }
}
// 🙈 Ocultar de la reposición un producto por 15 días (ej: uno que decidiste no reponer).
function _bcRepoIgnorarGet(){
  var o={}; try{o=JSON.parse(localStorage.getItem('bcRepoIgnorar')||'{}');}catch(e){o={};}
  var lim=Date.now()-15*86400000, changed=false;
  Object.keys(o).forEach(function(k){ if(!o[k]||o[k]<lim){ delete o[k]; changed=true; } });
  if(changed){ try{localStorage.setItem('bcRepoIgnorar',JSON.stringify(o));}catch(e){} }
  return o;
}
function _bcRepoIgnorar(prodId){
  var o=_bcRepoIgnorarGet(); o[prodId]=Date.now();
  try{localStorage.setItem('bcRepoIgnorar',JSON.stringify(o));}catch(e){}
  if(typeof toast==='function')toast('🙈 Ocultado por 15 días','tok');
  bcRenderReposicion();
}
function _bcRepoLimpiarIgnorados(){
  try{localStorage.removeItem('bcRepoIgnorar');}catch(e){}
  if(typeof toast==='function')toast('Se mostrarán de nuevo todos','tok');
  bcRenderReposicion();
}
// Muestra la urgencia en la cabecera del panel apenas se abre el Ayudante (sin expandir la lista).
function _bcRepoActualizarMini(){
  var mini=document.getElementById('bcRepoResumenMini'); if(!mini) return;
  function pintar(){
    try{
      var all=_bcCalcReposicion();
      var nQ=all.filter(function(x){return x.cat==='quiebre';}).length;
      var nR=all.filter(function(x){return x.cat==='reponer'&&x.sugerido>0;}).length;
      var invU=all.filter(function(x){return (x.cat==='quiebre'||x.cat==='reponer')&&x.sugerido>0;}).reduce(function(s,x){return s+x.sugerido*x.costoU;},0);
      mini.innerHTML=(nQ>0?"<b style='color:#e5484d'>🔴 "+nQ+" en quiebre</b> · ":"")+nR+" a reponer · inversión sugerida <b>"+_bcFmtU(invU)+"</b>";
      try{ localStorage.setItem('bcQuiebresCount',String(nQ)); }catch(e){}
      if(typeof _bcSetMenuBadge==='function') _bcSetMenuBadge(nQ);
    }catch(e){}
  }
  if(window._bcVentasAgg){ pintar(); } else if(typeof _bcCargarVentasRepo==='function'){ _bcCargarVentasRepo(pintar); }
}

// Reparte el presupuesto de a 1 unidad, priorizando por peso (ventas × rentabilidad),
// con prioridad decreciente para que sea PROPORCIONAL a la salida (5 de uno, 3 de otro...).
// Respeta el tope de cada producto (sugerido) y, si porCat, gasta por categoría S→1→2→3.
function _bcOptimizarPresupuesto(cands, presupuesto, porCat){
  // peso = valor por unidad: velocidad de venta × margen. El techo por producto evita
  // sobre-stockear (máx ~120 días de cobertura). Reparto proporcional a las ventas.
  cands.forEach(function(c){
    c.qty=0;
    c.precio=c.op.precio||0;
    c.peso=Math.max(0.15,c.x.velMes)*(1+Math.max(0,c.x.rM)/100);
    var techoCob=Math.max(0, Math.ceil((c.x.velDia||0)*120) - (c.x.dispFut||0));
    c.techo=Math.max(c.x.sugerido||0, techoCob, 1);
  });
  var restante=presupuesto;
  var grupos = porCat ? ['S','1','2','3','N',''] : [null];

  function fill(grupo, capFn){
    var guard=0;
    while(guard++<500000){
      var best=null, bestScore=-1;
      for(var i=0;i<grupo.length;i++){
        var c=grupo[i];
        var cap=capFn(c);
        if(c.qty>=cap) continue;
        if((c.precio||0)>restante+1e-6) continue;
        var urg=(c.x.cat==='quiebre'?2.2:c.x.cat==='reponer'?1.5:1.0);
        var sc=(c.peso*urg)/(c.qty+1); // prioridad decreciente → proporcional a ventas
        if(sc>bestScore){ bestScore=sc; best=c; }
      }
      if(!best) break;
      best.qty++; restante-=(best.precio||0);
    }
  }

  grupos.forEach(function(catAct){
    var grupo = (catAct===null) ? cands : cands.filter(function(c){ return String(c.x.p.cat||'')===catAct; });
    if(!grupo.length) return;
    // FASE 1 — cubrir lo URGENTE (necesidad a 60 días de quiebre/reponer)
    fill(grupo, function(c){ return (c.x.cat==='quiebre'||c.x.cat==='reponer') ? (c.x.sugerido||0) : 0; });
    // FASE 2 — desplegar el resto del presupuesto profundizando en los que más salen
    fill(grupo, function(c){ return c.techo; });
  });
  return restante;
}

function bcAutoToggleModo(){
  var modo=(document.getElementById('bcAutoModo')||{}).value||'presu';
  var wrap=document.getElementById('bcAutoPresuWrap');
  if(wrap) wrap.style.display=(modo==='todo')?'none':'';
  var pro=document.getElementById('bcAutoProControls');
  if(pro) pro.style.display=(modo==='presu')?'flex':'none';
}

// ═══════════════════════════════════════════════════════════════════════
// 🧠 ANÁLISIS PROFESIONAL DE COMPRA (2026-07)
// Mira TODO el universo de listas de proveedores y lo clasifica en:
//   🔄 REFORZAR (lo que ya rota y conviene reponer)
//   ✨ PROBAR NUEVO (oportunidades que todavía no vendés)
//   💰 GUARDAR (cuánto NO conviene gastar en vez de sobre-stockear)
// según el presupuesto, el perfil de riesgo y el criterio de nuevos elegido.
// ═══════════════════════════════════════════════════════════════════════

// Perfil: del presupuesto restante (tras cubrir lo URGENTE), qué % va a apostar
// a nuevos vs. profundizar lo que ya vendés, hasta qué techo de cobertura, y
// cuántas unidades de test comprar por producto nuevo.
var _BC_PERFILES = {
  conservador: { nuevosPct:0.20, techoDias:90,  testU:2, etiqueta:'Conservador' },
  equilibrado: { nuevosPct:0.40, techoDias:120, testU:3, etiqueta:'Equilibrado' },
  agresivo:    { nuevosPct:0.60, techoDias:150, testU:4, etiqueta:'Agresivo' }
};

// Marca comercial real: matchea el nombre de proveedor contra las marcas del
// catálogo (p.empresa), porque el campo "marca" de la lista viene ruidoso.
function _bcMarcasCatalogo(){
  var _n=(typeof prods!=='undefined'&&prods)?prods.length:0;
  if(window._bcMarcasCat && window._bcMarcasCatN===_n) return window._bcMarcasCat;
  window._bcMarcasCatN=_n;
  var set={};
  (prods||[]).forEach(function(p){
    var e=(p.empresa||'').trim(); if(!e) return;
    var k=bcNorm(e); if(k && k.length>=2) set[k]=e;
  });
  var arr=Object.keys(set).map(function(k){return {k:k,e:set[k]};});
  arr.sort(function(a,b){return b.k.length-a.k.length;}); // "maison alhambra" antes que "maison"
  window._bcMarcasCat=arr;
  return arr;
}
function _bcMarcaDe(nombreProv){
  var n=bcNorm(nombreProv||''); if(!n) return '';
  var arr=_bcMarcasCatalogo();
  for(var i=0;i<arr.length;i++){
    if(n===arr[i].k || n.indexOf(arr[i].k+' ')===0) return arr[i].e;
  }
  var w=(nombreProv||'').trim().split(/\s+/)[0]||'';
  return w?bcTitleCase(w):'';
}

// Rotación (unidades 90d) y margen medio por marca comercial.
function _bcStatsPorMarca(){
  if(window._bcMarcaStats) return window._bcMarcaStats;
  var agg=window._bcVentasAgg||{};
  var byMarca={};
  (prods||[]).forEach(function(p){
    if(p.activo===false) return;
    var e=(p.empresa||'').trim(); if(!e) return;
    var a=agg[p.id]||{u90:0};
    var r=calcP(p);
    var m=byMarca[e]=byMarca[e]||{u90:0,sumRM:0,nRM:0};
    m.u90 += (a.u90||0);
    if(r && isFinite(r.rM)){ m.sumRM+=r.rM; m.nRM++; }
  });
  Object.keys(byMarca).forEach(function(e){ var m=byMarca[e]; m.rM=m.nRM>0?m.sumRM/m.nRM:0; });
  window._bcMarcaStats=byMarca;
  return byMarca;
}

// ── Motor principal: devuelve el plan de compra ──
function _bcAnalisisPro(presu, perfilKey, criterioNuevos){
  window._bcMarcasCat=null; window._bcMarcaStats=null; // datos frescos cada análisis
  var perfil=_BC_PERFILES[perfilKey]||_BC_PERFILES.equilibrado;
  var repo=_bcCalcReposicion();
  var repoById={}; repo.forEach(function(x){ repoById[x.p.id]=x; });
  var marcaStats=_bcStatsPorMarca();
  var maxU90=1, maxRM=1;
  Object.keys(marcaStats).forEach(function(e){
    if(marcaStats[e].u90>maxU90)maxU90=marcaStats[e].u90;
    if(marcaStats[e].rM>maxRM)maxRM=marcaStats[e].rM;
  });

  // 1) Recorrer TODO el universo de líneas de proveedor
  var refPorProd={}, nuevosMap={};
  Object.keys(bcProveedores||{}).forEach(function(prov){
    (bcProveedores[prov]||[]).forEach(function(it,i){
      var precio=it.precio_usd||0; if(precio<=0) return;
      var m=bcFindInProds(it);
      if(m && m.id){
        var x=repoById[m.id]; if(!x) return;
        if(x.velMes>=0.5){
          var e=refPorProd[m.id]=refPorProd[m.id]||{x:x, ops:[]};
          e.ops.push({prov:prov, idx:i, precio:precio, nombreProv:it.nombre_proveedor||''});
        }
      } else {
        var key=bcNorm(it.nombre_norm||it.nombre_proveedor||''); if(!key) return;
        var prev=nuevosMap[key];
        if(!prev || precio<prev.precio){
          nuevosMap[key]={it:it, prov:prov, idx:i, precio:precio, marca:_bcMarcaDe(it.nombre_proveedor)};
        }
      }
    });
  });

  // 2) REFORZAR — mejor precio por producto
  var reforzar=[];
  Object.keys(refPorProd).forEach(function(pid){
    var e=refPorProd[pid];
    e.ops.sort(function(a,b){return a.precio-b.precio;});
    reforzar.push({x:e.x, op:e.ops[0], ops:e.ops, precio:e.ops[0].precio, qty:0, esNuevo:false});
  });

  // 3) NUEVOS — score según criterio elegido
  var nuevos=Object.keys(nuevosMap).map(function(k){
    var d=nuevosMap[k];
    var ms=marcaStats[d.marca]||{u90:0,rM:0};
    var score;
    if(criterioNuevos==='marca')       score=ms.u90;
    else if(criterioNuevos==='margen') score=ms.rM;
    else if(criterioNuevos==='barato') score=(d.precio>0?1000/d.precio:0);
    else                               score=(ms.u90/maxU90)*0.6+(ms.rM/maxRM)*0.4; // mixto
    return {it:d.it, op:{prov:d.prov, idx:d.idx, precio:d.precio, nombreProv:d.it.nombre_proveedor||''},
            prov:d.prov, precio:d.precio, marca:d.marca, u90Marca:ms.u90, rMMarca:ms.rM, score:score, qty:0, esNuevo:true, x:null};
  });
  nuevos.sort(function(a,b){return b.score-a.score;});

  // 4) REPARTO del presupuesto
  var gastado=0;
  // 4a) URGENTE primero (quiebre + reponer → cubrir "sugerido")
  var urgentes=reforzar.filter(function(c){return c.x.cat==='quiebre'||c.x.cat==='reponer';})
    .sort(function(a,b){var r={quiebre:0,reponer:1}; if(r[a.x.cat]!==r[b.x.cat])return r[a.x.cat]-r[b.x.cat]; return b.x.velMes-a.x.velMes;});
  urgentes.forEach(function(c){
    var falta=Math.max(0, c.x.sugerido);
    while(falta>0 && gastado+c.precio<=presu){ c.qty++; gastado+=c.precio; falta--; }
  });
  var urgenteUSD=gastado;
  var nUrg=urgentes.filter(function(c){return c.qty>0;}).length;

  // 4b) presupuesto restante → dividir reforzar-profundizar vs nuevos
  var resto=Math.max(0, presu-gastado);
  var budNuevos=resto*perfil.nuevosPct;
  var budReforzar=resto-budNuevos;

  // 4c) helpers de gasto (reciben plata disponible, devuelven lo gastado)
  function _peso(c){ return c.x.velMes*(1+Math.max(0,c.x.rM)/100)*(c.x.cat==='quiebre'?2.2:c.x.cat==='reponer'?1.5:1.0); }
  var pool=reforzar.filter(function(c){return c.x.velDia>0 && c.precio>0;});
  function _gastarReforzar(dispo){
    var g=0, guard=0;
    while(guard++<200000){
      var best=null,bestSc=-1;
      for(var i=0;i<pool.length;i++){
        var c=pool[i];
        if((c.x.dispFut+c.qty)/c.x.velDia >= perfil.techoDias) continue; // no sobre-stockear
        if(g+c.precio>dispo) continue;
        var sc=_peso(c)/(c.qty+1);
        if(sc>bestSc){bestSc=sc;best=c;}
      }
      if(!best) break;
      best.qty++; g+=best.precio;
    }
    return g;
  }
  function _gastarNuevos(dispo){
    var g=0;
    for(var j=0;j<nuevos.length;j++){
      var c=nuevos[j];
      if(c.precio<=0) continue;
      if((criterioNuevos==='marca'||criterioNuevos==='mixto') && c.u90Marca<=0) continue; // sin rotación de marca
      var falta=perfil.testU - c.qty; if(falta<=0) continue;
      while(falta>0 && g+c.precio<=dispo){ c.qty++; g+=c.precio; falta--; }
      if(g>=dispo) break;
    }
    return g;
  }
  // primer reparto según el mix del perfil
  var gastoRef=_gastarReforzar(budReforzar);
  var gastoNuevos=_gastarNuevos(budNuevos);
  gastado+=gastoRef+gastoNuevos;
  // reasignar el sobrante hasta el techo sano (evita guardar de más si hay dónde colocar)
  var sob=presu-gastado;
  if(sob>0){ var e1=_gastarReforzar(sob); gastoRef+=e1; gastado+=e1; sob=presu-gastado; }
  if(sob>0){ var e2=_gastarNuevos(sob);   gastoNuevos+=e2; gastado+=e2; }

  return {
    perfil:perfil, perfilKey:perfilKey, criterioNuevos:criterioNuevos,
    reforzar:reforzar.filter(function(c){return c.qty>0;}),
    nuevos:nuevos.filter(function(c){return c.qty>0;}),
    urgenteUSD:urgenteUSD, reforzarUSD:urgenteUSD+gastoRef, profundUSD:gastoRef, nuevosUSD:gastoNuevos,
    totalUSD:gastado, sobra:Math.max(0,presu-gastado), presu:presu, nUrgentes:nUrg,
    universo:{reforzables:reforzar.length, nuevosDisp:nuevos.length}
  };
}

// Carga el plan a los pedidos (reusa bcToggleLista); para NUEVOS setea el flag
// de "producto nuevo" (-1) para que salgan marcados y se creen al confirmar.
function _bcProCargarTodo(){
  var porProv=window._bcPedidoAutoData||{}; var provs=Object.keys(porProv);
  if(!provs.length){ if(typeof toast==='function')toast('Nada para cargar','twarn'); return; }
  var _r=_bcCargarTanda(function(cargar){
    provs.forEach(function(prov){
      (porProv[prov]||[]).forEach(function(c){
        if(c.qty<=0) return;
        var x=_bcItDeOp(c.op); if(!x){ cargar(c.op,0); return; }
        // 2026-12-23: "es nuevo" con la clave del renglón (_bcMK: código en los nombres cortados), no con el nombre
        if(c.esNuevo){ try{ bcSetManualMatch(_bcMK(x.it), -1); }catch(e){} }
        cargar(c.op, c.qty, c.precio);
      });
    });
  });
  if(typeof toast==='function')toast('¡Listo! '+_r.ok+' líneas cargadas'+_r.txt+'. Revisá cada proveedor y confirmá.','tok',6000);
}
function _bcProCargarProv(prov){
  var data=(window._bcPedidoAutoData||{})[prov];
  if(!data||!data.length){ if(typeof toast==='function')toast('Nada para cargar','twarn'); return; }
  var _r=_bcCargarTanda(function(cargar){
    data.forEach(function(c){
      if(c.qty<=0) return;
      var x=_bcItDeOp(c.op); if(!x){ cargar(c.op,0); return; }
      if(c.esNuevo){ try{ bcSetManualMatch(_bcMK(x.it), -1); }catch(e){} }
      cargar(c.op, c.qty, c.precio);
    });
  });
  if(typeof toast==='function')toast('Cargadas '+_r.ok+' líneas de '+prov+_r.txt+' — revisá y confirmá','tok',6000);
}

// Corregir el macheo de una línea del plan (reusa el modal de equiparación del ayudante)
function _bcPlanEditarMatch(key){
  var c=_bcAutoFindByKey(key); if(!c){ if(typeof toast==='function')toast('No encuentro la línea','terr'); return; }
  var _x=_bcItDeOp(c.op), it=_x&&_x.it;
  if(!it){ if(typeof toast==='function')toast('No encuentro la línea del proveedor','terr'); return; }
  var mk=_bcMK(it);
  var cur=c.esNuevo?-1:((c.x&&c.x.p)?c.x.p.id:null);
  bcAbrirMatchModal(mk, cur, it.nombre_proveedor||it.nombre_norm||'');
}
// Re-arma el plan tras un cambio de macheo, si el plan está a la vista
function _bcPlanReRender(){
  var cont=document.getElementById('bcAutoContent');
  if(!cont) return;
  if((cont.innerHTML||'').indexOf('Cargar TODO el plan')<0) return;
  try{
    var pl=null;
    if(window._bcPresetActivo){ pl=_bcPresetArmar(window._bcPresetActivo.tipo, window._bcPresetActivo.presu); }
    else if(window._bcPlanParams){ pl=_bcAnalisisPro(window._bcPlanParams.presu, window._bcPlanParams.perfil, window._bcPlanParams.criterio); }
    if(!pl) return;
    _bcRenderAnalisisPro(pl);
    if(typeof toast==='function')toast('Plan recalculado con el nuevo macheo ✓','tok');
  }catch(e){ console.error('[plan re-render]',e); }
}
// ── Render del plan profesional ──
function _bcRenderAnalisisPro(plan){
  var cont=document.getElementById('bcAutoContent'); if(!cont) return;
  // armar window._bcPedidoAutoData con keys 'a'+n (reusa bcAutoSetQty/Precio/QuitarLinea)
  var porProv={}, kc=0;
  var todas=plan.reforzar.concat(plan.nuevos);
  todas.forEach(function(c){ c.key='a'+(kc++); (porProv[c.op.prov]=porProv[c.op.prov]||[]).push(c); });
  window._bcPedidoAutoData=porProv;

  function _nomProv(c){
    // nombre TAL COMO FIGURA EN EL PROVEEDOR (con sus ML) — evita malas interpretaciones
    return (c.op&&c.op.nombreProv) || (c.it&&c.it.nombre_proveedor) || '';
  }
  function _lineaRef(c){
    var x=c.x, col=x.cat==='quiebre'?'#e5484d':x.cat==='reponer'?'#f0a020':'#3fae74';
    var emo=x.cat==='quiebre'?'🔴':x.cat==='reponer'?'🟠':'🟢';
    var cobHoy=(x.velDia>0)?Math.round(x.dispFut/x.velDia):999;
    var cobFin=(x.velDia>0)?Math.round((x.dispFut+c.qty)/x.velDia):999;
    var dH=cobHoy>=365?'+1 año':(cobHoy+'d');
    var dF=cobFin>=365?'+1 año':(cobFin+'d');
    var cat=_prodMl(x.p);
    return "<div data-afila='"+c.key+"' style='display:flex;align-items:center;gap:.5rem;padding:.35rem 0;border-top:1px solid var(--bd)'>"+
      "<div style='width:5px;height:34px;background:"+col+";border-radius:3px;flex-shrink:0'></div>"+
      "<div style='flex:1;min-width:0'>"+
        "<div style='font-size:.73rem;color:var(--tx);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'>"+_admEsc(_nomProv(c))+"</div>"+
        "<div onclick=\"_bcPlanEditarMatch('"+c.key+"')\" style='font-size:.56rem;color:var(--tx3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer'>↳ macheo: "+_genCatTag(x.p)+_admEsc(cat)+" <span style='color:var(--acc);font-weight:600'>✏️ cambiar</span></div>"+
        "<div style='font-size:.58rem;color:var(--tx3)'>"+emo+" Se vende <b>"+(x.velMes>=10?Math.round(x.velMes):x.velMes.toFixed(1))+"/mes</b> · te queda para <b>~"+dH+"</b> (stock "+x.libre+(x.viaje>0?"+✈️"+x.viaje:"")+") → te sugiero <b>"+c.qty+"u</b> (llegás a ~"+dF+")"+(x.rM>0?" · deja "+Math.round(x.rM)+"% marg":"")+"</div>"+
      "</div>"+
      _inputsLinea(c,col)+"</div>";
  }
  function _lineaNuevo(c){
    var col='#a855f7';
    var extra=c.u90Marca>0?(c.marca+" vende "+c.u90Marca+"u/trim"):(c.marca||'marca s/dato');
    if(c.rMMarca>0) extra+=" · ~"+Math.round(c.rMMarca)+"% marg";
    return "<div data-afila='"+c.key+"' style='display:flex;align-items:center;gap:.5rem;padding:.35rem 0;border-top:1px solid var(--bd)'>"+
      "<div style='width:5px;height:34px;background:"+col+";border-radius:3px;flex-shrink:0'></div>"+
      "<div style='flex:1;min-width:0'>"+
        "<div style='font-size:.73rem;color:var(--tx);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'>"+_admEsc(_nomProv(c))+" <span style='font-size:.55rem;color:#c084fc;font-weight:700'>NUEVO</span></div>"+
        "<div onclick=\"_bcPlanEditarMatch('"+c.key+"')\" style='font-size:.56rem;color:#c084fc;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer'>↳ nuevo (no está en tu catálogo) <span style='color:var(--acc);font-weight:600'>✏️ ¿es tuyo?</span></div>"+
        "<div style='font-size:.58rem;color:var(--tx3)'>✨ "+_admEsc(extra)+" · probar "+c.qty+"u</div>"+
      "</div>"+
      _inputsLinea(c,col)+"</div>";
  }
  function _inputsLinea(c,col){
    return "<div style='text-align:center;flex-shrink:0'><div style='font-size:.5rem;color:var(--tx3)'>u$d c/u</div><input type='number' step='0.01' value='"+(c.precio||0).toFixed(2)+"' onchange=\"bcAutoSetPrecio('"+c.key+"',this.value)\" style='width:56px;padding:.2rem;text-align:center;background:var(--sur3);border:1px solid var(--bd);border-radius:5px;color:var(--tx2);font-size:.68rem'></div>"+
      "<div style='text-align:center;flex-shrink:0'><div style='font-size:.5rem;color:var(--tx3)'>pedir</div><input type='number' min='0' value='"+c.qty+"' onchange=\"bcAutoSetQty('"+c.key+"',this.value)\" style='width:46px;padding:.2rem;text-align:center;background:var(--gdim);border:1px solid "+col+";border-radius:5px;color:"+col+";font-weight:800;font-size:.85rem'></div>"+
      "<button onclick=\"bcAutoQuitarLinea('"+c.key+"',this)\" title='Quitar' style='background:transparent;border:none;color:var(--red);cursor:pointer;font-size:.8rem;flex-shrink:0;padding:.1rem .25rem'>&#10006;</button>";
  }
  function _grupoProv(arr, render){
    var byP={}; arr.forEach(function(c){ (byP[c.op.prov]=byP[c.op.prov]||[]).push(c); });
    return Object.keys(byP).sort(function(a,b){return byP[b].length-byP[a].length;}).map(function(prov){
      var lista=byP[prov], tot=lista.reduce(function(s,c){return s+c.qty*(c.precio||0);},0);
      return "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:.6rem;margin-bottom:.55rem'>"+
        "<div style='display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin-bottom:.2rem'>"+
          "<span style='font-weight:800;color:var(--acc);font-size:.82rem'>"+_admEsc(prov)+" <span style='font-size:.6rem;color:var(--tx3)'>"+lista.length+" prod · "+_bcFmtU(tot)+"</span></span>"+
          "<button onclick=\"_bcProCargarProv('"+String(prov).replace(/'/g,"\\'")+"')\" style='padding:.3rem .6rem;background:var(--acc);border:none;border-radius:6px;color:#000;font-weight:700;font-size:.66rem;cursor:pointer'>⬇️ Cargar</button>"+
        "</div>"+lista.map(render).join('')+"</div>";
    }).join('');
  }

  var html="";
  html+="<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:"+(plan.esPreset?".2rem":".5rem")+"'>"+
    "<div style='font-size:.82rem;font-weight:800;color:var(--tx)'>"+(plan.esPreset?plan.perfil.etiqueta:"🧠 Plan de compra · "+plan.perfil.etiqueta)+"</div>"+
    "<button onclick=\"document.getElementById('bcAutoContent').innerHTML=''\" style='background:none;border:1px solid var(--bd);border-radius:6px;color:var(--tx3);font-size:.62rem;padding:.2rem .5rem;cursor:pointer'>✕ cerrar</button></div>";
  if(plan.esPreset && plan.presetDesc){ html+="<div style='font-size:.64rem;color:var(--tx3);margin-bottom:.55rem'>"+_admEsc(plan.presetDesc)+"</div>"; }

  // desglose del presupuesto (barra)
  var p=plan.presu||1;
  function _pct(v){return Math.max(0,Math.min(100,(v/p)*100));}
  html+="<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:.7rem;margin-bottom:.7rem'>"+
    "<div style='display:flex;height:12px;border-radius:6px;overflow:hidden;background:var(--sur3);margin-bottom:.5rem'>"+
      "<div style='width:"+_pct(plan.urgenteUSD)+"%;background:#e5484d' title='Urgente'></div>"+
      "<div style='width:"+_pct(plan.profundUSD)+"%;background:#3fae74' title='Reforzar'></div>"+
      "<div style='width:"+_pct(plan.nuevosUSD)+"%;background:#a855f7' title='Nuevos'></div>"+
      "<div style='width:"+_pct(plan.sobra)+"%;background:var(--bd2)' title='Guardar'></div>"+
    "</div>"+
    "<div style='display:flex;flex-wrap:wrap;gap:.4rem .9rem;font-size:.62rem'>"+
      "<span style='color:#e5484d;font-weight:700'>🔴 Urgente "+_bcFmtU(plan.urgenteUSD)+"</span>"+
      "<span style='color:#3fae74;font-weight:700'>🔄 Reforzar "+_bcFmtU(plan.profundUSD)+"</span>"+
      "<span style='color:#c084fc;font-weight:700'>✨ Nuevos "+_bcFmtU(plan.nuevosUSD)+"</span>"+
      "<span style='color:var(--tx2);font-weight:700'>💰 Guardar "+_bcFmtU(plan.sobra)+"</span>"+
      "<span style='color:var(--tx3);margin-left:auto'>de "+_bcFmtU(plan.presu)+"</span>"+
    "</div></div>";

  // consejo de ahorro
  if(plan.sobra > plan.presu*0.10 && plan.sobra > 40){
    html+="<div style='background:rgba(240,160,32,.08);border:1px solid rgba(240,160,32,.35);border-radius:9px;padding:.55rem .7rem;margin-bottom:.7rem;font-size:.66rem;color:var(--tx2);line-height:1.4'>"+
      "💰 <b style='color:#f0a020'>Te conviene guardar "+_bcFmtU(plan.sobra)+"</b> en vez de gastarlo. "+(plan.esPreset?"Con esta estrategia no hay más productos sanos donde colocar la plata sin sobre-stockear. Probá otra estrategia o el plan inteligente.":"Cubrí lo urgente, reforzaste lo que rota hasta ~"+plan.perfil.techoDias+" días y probaste nuevos; forzar más sería sobre-stockear. Si querés arriesgar más, subí el perfil a <b>Agresivo</b>.")+"</div>";
  }

  html+="<button onclick='_bcProCargarTodo()' style='width:100%;padding:.55rem;background:linear-gradient(135deg,#7b61ff,#9d7bff);border:none;border-radius:9px;color:#fff;font-weight:800;font-size:.82rem;cursor:pointer;margin-bottom:.8rem'>⬇️ Cargar TODO el plan a los pedidos</button>";

  // sección reforzar
  if(plan.reforzar.length){
    html+="<div style='font-size:.72rem;font-weight:800;color:#3fae74;margin:.2rem 0 .4rem'>🔄 Reforzar lo que ya rota ("+plan.reforzar.length+")</div>"+_grupoProv(plan.reforzar,_lineaRef);
  }
  // sección nuevos
  if(plan.nuevos.length){
    html+="<div style='font-size:.72rem;font-weight:800;color:#c084fc;margin:.6rem 0 .4rem'>✨ Probar productos nuevos ("+plan.nuevos.length+")</div>"+
      "<div style='font-size:.6rem;color:var(--tx3);margin-bottom:.4rem'>Apuestas de pocas unidades para testear, priorizadas por: "+
      (plan.criterioNuevos==='marca'?'marcas que ya te rotan':plan.criterioNuevos==='margen'?'mejor margen':plan.criterioNuevos==='barato'?'menor precio (bajo riesgo)':'marca que rota + margen')+".</div>"+
      _grupoProv(plan.nuevos,_lineaNuevo);
  }
  if(!plan.reforzar.length && !plan.nuevos.length){
    html+="<div class='empty' style='margin-top:.4rem'>Con u$d "+plan.presu+" y este perfil no arma nada. Subí el presupuesto o cambiá el perfil/criterio.</div>";
  }
  cont.innerHTML=html;
}


// ═══════════════════════════════════════════════════════════════════════
// 🎯 BOTONES DE COMPRA RÁPIDA (presets, 2026-07)
// Ponés el presupuesto y tocás un botón con una estrategia; el sistema arma
// el pedido con productos comprables (que estén en tus listas), en unidades
// proporcionales al monto. Reusa el render del plan (incluye editar macheo).
// ═══════════════════════════════════════════════════════════════════════
var _BC_PRESETS = {
  vendidos:    { nombre:'Más vendidos',      emoji:'🔥', desc:'Los que más salen, en unidades proporcionales a la venta.',
                 filtro:function(x){return x.velMes>=1;}, score:function(x){return x.velMes;}, techoDias:75 },
  rentables:   { nombre:'Mayor rentabilidad', emoji:'💎', desc:'Buen margen y con rotación asegurada (ganancia + salida).',
                 filtro:function(x){return x.rM>=25 && x.velMes>=1;}, score:function(x){return x.rM*Math.min(x.velMes,12);}, techoDias:75 },
  urgente:     { nombre:'Reponer urgente',    emoji:'⚡', desc:'Quiebres y lo que se está por acabar. Lo que no puede faltar.',
                 filtro:function(x){return x.cat==='quiebre'||x.cat==='reponer';}, score:function(x){return (x.cat==='quiebre'?1000:500)+x.velMes;}, techoDias:60, cubreSugerido:true },
  marcasTop:   { nombre:'Marcas top',         emoji:'🏆', desc:'Concentrado en tus marcas más fuertes.',
                 filtro:function(x){return _BC_MTOP[bcNorm(x.p.empresa||'')] && x.velMes>=0.5;}, score:function(x){return x.velMes;}, techoDias:75 },
  crecimiento: { nombre:'En crecimiento',     emoji:'📈', desc:'Los que venden más que el mes pasado; anticipar la demanda.',
                 filtro:function(x){return x.tend===1 && x.velMes>=1;}, score:function(x){return x.velMes*2;}, techoDias:90 },
  nuevos:      { nombre:'Sumar nuevos',        emoji:'✨', desc:'Productos que todavía no vendés, de marcas que rotan bien.',
                 soloNuevos:true, testU:3 }
};
var _BC_MTOP = {}; // set de marcas top (normalizadas), se llena por preset

function _bcMarcasTopSet(n){
  var st=_bcStatsPorMarca();
  var arr=Object.keys(st).map(function(e){return {e:e,u90:st[e].u90};}).filter(function(x){return x.u90>0;});
  arr.sort(function(a,b){return b.u90-a.u90;});
  var top={}; arr.slice(0,n||8).forEach(function(x){ top[bcNorm(x.e)]=true; });
  return top;
}

// Candidatos NUEVOS (líneas de proveedor sin macheo, de marcas que rotan)
function _bcNuevosParaPreset(){
  window._bcMarcasCat=null; window._bcMarcaStats=null;
  var marcaStats=_bcStatsPorMarca();
  var nuevosMap={};
  Object.keys(bcProveedores||{}).forEach(function(prov){
    (bcProveedores[prov]||[]).forEach(function(it,i){
      var precio=it.precio_usd||0; if(precio<=0) return;
      var m=bcFindInProds(it); if(m && m.id) return;
      var key=bcNorm(it.nombre_norm||it.nombre_proveedor||''); if(!key) return;
      var prev=nuevosMap[key];
      if(!prev || precio<prev.precio) nuevosMap[key]={it:it,prov:prov,idx:i,precio:precio,marca:_bcMarcaDe(it.nombre_proveedor)};
    });
  });
  var arr=Object.keys(nuevosMap).map(function(k){
    var d=nuevosMap[k], ms=marcaStats[d.marca]||{u90:0,rM:0};
    return {it:d.it, op:{prov:d.prov,idx:d.idx,precio:d.precio,nombreProv:d.it.nombre_proveedor||''}, prov:d.prov,
            precio:d.precio, marca:d.marca, u90Marca:ms.u90, rMMarca:ms.rM, score:ms.u90, qty:0, esNuevo:true, x:null};
  }).filter(function(c){return c.u90Marca>0;});
  arr.sort(function(a,b){return b.score-a.score;});
  return arr;
}

// Arma el pedido según el preset. Devuelve una estructura compatible con _bcRenderAnalisisPro.
function _bcPresetArmar(tipoKey, presu){
  var cfg=_BC_PRESETS[tipoKey]; if(!cfg) return null;
  if(tipoKey==='marcasTop') _BC_MTOP=_bcMarcasTopSet(8);
  var reforzar=[], nuevos=[], gastado=0;

  if(!cfg.soloNuevos){
    var repo=_bcCalcReposicion();
    var indice=_bcIndiceProveedores();
    repo.forEach(function(x){
      if(cfg.filtro && !cfg.filtro(x)) return;
      var ofs=indice[x.p.id]; if(!ofs||!ofs.length) return;
      ofs=ofs.slice().sort(function(a,b){return a.precio-b.precio;});
      var op=ofs[0]; if(op.precio<=0) return;
      var sc=cfg.score?cfg.score(x):x.velMes; if(sc<=0) return;
      reforzar.push({x:x, op:{prov:op.prov,idx:op.idx,precio:op.precio,nombreProv:op.nombreProv}, ops:ofs, precio:op.precio, qty:0, esNuevo:false, _score:sc});
    });
    reforzar.sort(function(a,b){return b._score-a._score;});

    // Urgente: primero cubrir el "sugerido" de cada uno (por prioridad)
    if(cfg.cubreSugerido){
      reforzar.forEach(function(c){
        var falta=Math.max(0,c.x.sugerido);
        while(falta>0 && gastado+c.precio<=presu){ c.qty++; gastado+=c.precio; falta--; }
      });
    }
    // Repartir el resto proporcional al score, respetando techo de cobertura
    var pool=reforzar.filter(function(c){return c.x.velDia>0 && c.precio>0;});
    var techo=cfg.techoDias||75, guard=0;
    while(gastado<presu && guard++<200000){
      var best=null,bs=-1;
      for(var i=0;i<pool.length;i++){
        var c=pool[i];
        if(techo>0 && (c.x.dispFut+c.qty)/c.x.velDia >= techo) continue;
        if(gastado+c.precio>presu) continue;
        var s=c._score/(c.qty+1);
        if(s>bs){bs=s;best=c;}
      }
      if(!best) break;
      best.qty++; gastado+=best.precio;
    }
  }

  var gastoNuevos=0;
  if(cfg.soloNuevos){
    nuevos=_bcNuevosParaPreset();
    var testU=cfg.testU||3;
    for(var j=0;j<nuevos.length && gastado<presu;j++){
      var c=nuevos[j]; if(c.precio<=0) continue;
      var falta=testU;
      while(falta>0 && gastado+c.precio<=presu){ c.qty++; gastado+=c.precio; gastoNuevos+=c.precio; falta--; }
    }
  }

  var refUSD=reforzar.reduce(function(s,c){return s+c.qty*c.precio;},0);
  return {
    perfil:{etiqueta:cfg.emoji+' '+cfg.nombre, techoDias:cfg.techoDias||0}, perfilKey:tipoKey, criterioNuevos:'marca',
    esPreset:true, presetDesc:cfg.desc,
    reforzar:reforzar.filter(function(c){return c.qty>0;}),
    nuevos:nuevos.filter(function(c){return c.qty>0;}),
    urgenteUSD:0, reforzarUSD:refUSD, profundUSD:refUSD, nuevosUSD:gastoNuevos,
    totalUSD:gastado, sobra:Math.max(0,presu-gastado), presu:presu, nUrgentes:0,
    universo:{reforzables:reforzar.length, nuevosDisp:nuevos.length}
  };
}

// Handler de botón: lee el presupuesto de arriba y arma el preset.
function _bcPresetGenerar(tipo){
  var presu=parseFloat((document.getElementById('bcAutoPresu')||{}).value)||0;
  if(!presu||presu<=0){ if(typeof toast==='function')toast('Poné un presupuesto en u$d arriba primero','twarn'); var i=document.getElementById('bcAutoPresu'); if(i)i.focus(); return; }
  var cont=document.getElementById('bcAutoContent'); if(!cont) return;
  if(!window._bcVentasAgg){ cont.innerHTML="<div class='loading'><div class='spin'></div>Cargando ventas…</div>"; _bcCargarVentasRepo(function(){ _bcPresetGenerar(tipo); }); return; }
  var nom=_BC_PRESETS[tipo]?_BC_PRESETS[tipo].nombre:'';
  cont.innerHTML="<div class='loading'><div class='spin'></div>Armando «"+nom+"»…</div>";
  window._bcPlanParams=null; window._bcPresetActivo={tipo:tipo, presu:presu};
  setTimeout(function(){ try{ var plan=_bcPresetArmar(tipo,presu); _bcRenderAnalisisPro(plan); }catch(e){ cont.innerHTML="<div class='empty' style='margin-top:.4rem'>No pude armar «"+nom+"»: "+((e&&e.message)||e)+"</div>"; } }, 30);
}


function bcArmarPedidoAuto(){
  var cont=document.getElementById('bcAutoContent'); if(!cont) return;
  var provKeys=Object.keys(bcProveedores||{});
  if(!provKeys.length){ cont.innerHTML="<div class='empty' style='margin-top:.4rem'>Cargá al menos una lista de proveedor (arriba en «Cargar proveedores») y volvé a tocar el botón.</div>"; return; }
  if(!window._bcVentasAgg){ cont.innerHTML="<div class='loading'><div class='spin'></div>Analizando ventas y cruzando con las listas...</div>"; _bcCargarVentasRepo(function(){bcArmarPedidoAuto();}); return; }

  var presu=parseFloat((document.getElementById('bcAutoPresu')||{}).value)||0;
  var modo=(document.getElementById('bcAutoModo')||{}).value||'presu';
  // 🧠 MODO PRESUPUESTO → cerebro profesional (reforzar / nuevos / guardar)
  if(modo==='presu'){
    if(!presu||presu<=0){ cont.innerHTML="<div class='empty' style='margin-top:.4rem'>Poné un presupuesto en u$d y toco de nuevo.</div>"; return; }
    var _perfilKey=(document.getElementById('bcAutoPerfil')||{}).value||'equilibrado';
    var _criterio=(document.getElementById('bcAutoCriterio')||{}).value||'mixto';
    window._bcPlanParams={presu:presu, perfil:_perfilKey, criterio:_criterio};
    window._bcPresetActivo=null;
    var _nLineas=0; Object.keys(bcProveedores||{}).forEach(function(k){_nLineas+=(bcProveedores[k]||[]).length;});
    cont.innerHTML="<div class='loading'><div class='spin'></div>Analizando "+_nLineas+" l&iacute;neas de proveedor, ventas, stock y viaje&hellip;</div>";
    setTimeout(function(){ try{ var plan=_bcAnalisisPro(presu,_perfilKey,_criterio); _bcRenderAnalisisPro(plan); }catch(e){ cont.innerHTML="<div class='empty' style='margin-top:.4rem'>No pude armar el plan: "+((e&&e.message)||e)+"</div>"; } }, 30);
    return;
  }
  var usoPresu=(modo==='presu'||modo==='cat')&&presu>0;
  var repo=_bcCalcReposicion();
  // En modo presupuesto: TODO lo que se mueve (para poder desplegar el presupuesto,
  // no solo lo urgente). En modo "todo": solo lo urgente a cubrir a 60 días.
  var aPedir = usoPresu
    ? repo.filter(function(x){ return x.velMes>0 && x.cat!=='dormido'; })
    : repo.filter(function(x){ return x.sugerido>0 && (x.cat==='quiebre'||x.cat==='reponer'); });
  var indice=_bcIndiceProveedores();

  var cands=[], sinProv=[];
  aPedir.forEach(function(x){
    var ops=(indice[x.p.id]||[]).slice();
    if(!ops.length){ if(x.cat==='quiebre'||x.cat==='reponer') sinProv.push(x); return; }
    ops.sort(function(a,b){return (a.precio||9e9)-(b.precio||9e9);});
    cands.push({x:x, op:ops[0], ops:ops, qty:0, precio:ops[0].precio||0});
  });

  var sobra=0;
  if(usoPresu){ sobra=_bcOptimizarPresupuesto(cands, presu, modo==='cat'); }
  else { cands.forEach(function(c){ c.qty=c.x.sugerido; c.precio=c.op.precio||0; }); }

  var conCant=cands.filter(function(c){return c.qty>0;});
  if(usoPresu && !conCant.length){ cont.innerHTML="<div class='empty' style='margin-top:.4rem'>Con u$d "+presu+" no alcanza ni para una unidad de lo que conviene. Subí el presupuesto.</div>"; return; }

  var porProv={};
  conCant.forEach(function(c){ (porProv[c.op.prov]=porProv[c.op.prov]||[]).push(c); });
  var rank={quiebre:0,reponer:1,aire:2};
  var kc=0;
  Object.keys(porProv).forEach(function(prov){
    porProv[prov].sort(function(a,b){ if(rank[a.x.cat]!==rank[b.x.cat])return rank[a.x.cat]-rank[b.x.cat]; return b.x.velMes-a.x.velMes; });
    porProv[prov].forEach(function(c){ c.key='a'+(kc++); });
  });
  window._bcPedidoAutoData=porProv;

  var provsOrden=Object.keys(porProv).sort(function(a,b){return porProv[b].length-porProv[a].length;});
  var invTotal=0,unidTotal=0; provsOrden.forEach(function(prov){ porProv[prov].forEach(function(c){ invTotal+=c.qty*(c.precio||0); unidTotal+=c.qty; }); });

  var topVend=conCant.slice().sort(function(a,b){return b.x.velMes-a.x.velMes;}).slice(0,5);
  var topRent=conCant.slice().filter(function(c){return c.x.rM>0;}).sort(function(a,b){return b.x.rM-a.x.rM;}).slice(0,5);
  function _miniList(arr,fmtVal){
    return arr.map(function(c,i){
      var nom=((c.x.p.nombre||'').indexOf(' - ')>-1?(c.x.p.nombre||'').split(' - ')[1]:(c.x.p.nombre||''))+_bcSufMl(c.x.p);
      return "<div style='display:flex;justify-content:space-between;gap:.5rem;padding:.18rem 0;border-bottom:1px solid var(--bd);font-size:.66rem'><span style='color:var(--tx2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap'>"+(i+1)+". "+_admEsc(nom)+"</span><b style='color:var(--acc);white-space:nowrap'>"+fmtVal(c)+"</b></div>";
    }).join('');
  }

  var html="";
  html+="<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:.5rem'>"+
    "<div style='font-size:.8rem;font-weight:800;color:var(--tx)'>🤖 Pedido armado</div>"+
    "<button onclick=\"document.getElementById('bcAutoContent').innerHTML=''\" style='background:none;border:1px solid var(--bd);border-radius:6px;color:var(--tx3);font-size:.62rem;padding:.2rem .5rem;cursor:pointer'>✕ cerrar</button></div>";
  // Resumen
  html+="<div style='display:flex;flex-wrap:wrap;gap:.5rem;margin-bottom:.7rem'>"+
    "<div style='flex:1;min-width:110px;background:var(--sur);border:1px solid var(--bd);border-radius:8px;padding:.5rem .65rem'><div style='font-size:.56rem;color:var(--tx3);text-transform:uppercase;font-weight:700'>Unidades</div><div style='font-size:1.15rem;font-weight:800;color:var(--tx)' id='bcAutoUnid'>"+unidTotal+"</div><div style='font-size:.54rem;color:var(--tx3)'>"+conCant.length+" productos · "+provsOrden.length+" prov.</div></div>"+
    "<div style='flex:1;min-width:120px;background:rgba(99,187,106,.08);border:1px solid rgba(99,187,106,.35);border-radius:8px;padding:.5rem .65rem'><div style='font-size:.56rem;color:var(--green);text-transform:uppercase;font-weight:700'>💵 Total</div><div style='font-size:1.1rem;font-weight:800;color:var(--tx)' id='bcAutoTotalGen'>"+_bcFmtU(invTotal)+"</div>"+(usoPresu?"<div style='font-size:.54rem;color:var(--tx3)'>de u$d "+presu+" · sobran "+_bcFmtU(Math.max(0,sobra))+"</div>":"<div style='font-size:.54rem;color:var(--tx3)'>sin límite</div>")+"</div>"+
    (sinProv.length?"<div style='flex:1;min-width:110px;background:rgba(240,160,32,.08);border:1px solid rgba(240,160,32,.35);border-radius:8px;padding:.5rem .65rem'><div style='font-size:.56rem;color:#f0a020;text-transform:uppercase;font-weight:700'>⚠️ Sin lista</div><div style='font-size:1.15rem;font-weight:800;color:var(--tx)'>"+sinProv.length+"</div><div style='font-size:.54rem;color:var(--tx3)'>no cargados</div></div>":"")+
    "</div>";
  // Comparativas
  if(topVend.length||topRent.length){
    html+="<div style='display:flex;flex-wrap:wrap;gap:.6rem;margin-bottom:.7rem'>";
    if(topVend.length) html+="<div style='flex:1;min-width:190px;background:var(--sur);border:1px solid var(--bd);border-radius:8px;padding:.5rem .65rem'><div style='font-size:.62rem;color:var(--tx2);font-weight:700;margin-bottom:.25rem'>🔥 Los que más salen</div>"+_miniList(topVend,function(c){return (c.x.velMes>=10?Math.round(c.x.velMes):c.x.velMes.toFixed(1))+"/mes";})+"</div>";
    if(topRent.length) html+="<div style='flex:1;min-width:190px;background:var(--sur);border:1px solid var(--bd);border-radius:8px;padding:.5rem .65rem'><div style='font-size:.62rem;color:var(--tx2);font-weight:700;margin-bottom:.25rem'>💎 Los más rentables</div>"+_miniList(topRent,function(c){return Math.round(c.x.rM)+"%";})+"</div>";
    html+="</div>";
  }
  // Cargar todo
  if(usoPresu && sobra > presu*0.12 && sobra > 50){
    html+="<div style='background:rgba(240,160,32,.08);border:1px solid rgba(240,160,32,.35);border-radius:9px;padding:.6rem .7rem;margin-bottom:.7rem'>"+
      "<div style='font-size:.72rem;font-weight:700;color:#f0a020'>&#128161; Te quedan u$d "+_bcFmtU(sobra)+" sin usar</div>"+
      "<div style='font-size:.62rem;color:var(--tx2);margin-top:.25rem;line-height:1.35'>Cubrí lo urgente y profundicé stock hasta ~120 días en lo que más sale de tus listas. Para desplegar el resto del presupuesto, cargá más listas de proveedores"+(sinProv.length?" — hay <b>"+sinProv.length+"</b> productos urgentes que NO están en tus listas (ver abajo)":"")+".</div></div>";
  }
  html+="<div style='margin-bottom:.7rem'><button onclick='bcRepoCargarTodo()' style='width:100%;padding:.55rem;background:linear-gradient(135deg,#7b61ff,#9d7bff);border:none;border-radius:9px;color:#fff;font-weight:800;font-size:.82rem;cursor:pointer'>⬇️ Cargar TODO a los pedidos</button></div>";

  provsOrden.forEach(function(prov){
    var lista=porProv[prov];
    var totalProv=lista.reduce(function(s,c){return s+c.qty*(c.precio||0);},0);
    html+="<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:.7rem;margin-bottom:.7rem'>"+
      "<div style='display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin-bottom:.4rem;flex-wrap:wrap'>"+
        "<div><span style='font-weight:800;color:var(--acc);font-size:.9rem'>"+_admEsc(prov)+"</span> <span style='font-size:.63rem;color:var(--tx3)'>"+lista.length+" prod · <b id='bcAutoTotProv_"+String(prov).replace(/[^A-Za-z0-9]/g,'')+"'>"+_bcFmtU(totalProv)+"</b></span></div>"+
        "<button onclick=\"bcRepoCargarProv('"+String(prov).replace(/'/g,"\\'")+"')\" style='padding:.35rem .7rem;background:var(--acc);border:none;border-radius:7px;color:#000;font-weight:700;font-size:.7rem;cursor:pointer'>⬇️ Cargar</button>"+
      "</div>";
    lista.forEach(function(c){
      var x=c.x, col=x.cat==='quiebre'?'#e5484d':x.cat==='reponer'?'#f0a020':'#3fae74';
      var _emo=x.cat==='quiebre'?'🔴':x.cat==='reponer'?'🟠':'🟢';
      var _cubre=(x.velDia>0)?Math.round((x.dispFut+c.qty)/x.velDia):999;
      var _cubreTxt=_cubre>=365?'+1 año':(_cubre+'d');
      var nom=((x.p.nombre||'').indexOf(' - ')>-1?(x.p.nombre||'').split(' - ')[1]:(x.p.nombre||''))+_bcSufMl(x.p);
      html+="<div data-afila='"+c.key+"' style='display:flex;align-items:center;gap:.5rem;padding:.35rem 0;border-top:1px solid var(--bd)'>"+
        "<div style='width:5px;height:34px;background:"+col+";border-radius:3px;flex-shrink:0'></div>"+
        "<div style='flex:1;min-width:0'>"+
          "<div style='font-size:.73rem;color:var(--tx);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'>"+_admEsc(nom)+"</div>"+
          "<div style='font-size:.58rem;color:var(--tx3)'>"+_emo+" vende "+(x.velMes>=10?Math.round(x.velMes):x.velMes.toFixed(1))+"/mes · stock "+x.libre+" +✈️"+x.viaje+" → con esto cubrís ~"+_cubreTxt+(x.rM>0?" · "+Math.round(x.rM)+"% marg":"")+"</div>"+
        "</div>"+
        "<div style='text-align:center;flex-shrink:0'><div style='font-size:.5rem;color:var(--tx3)'>u$d c/u</div><input type='number' step='0.01' value='"+(c.precio||0).toFixed(2)+"' onchange=\"bcAutoSetPrecio('"+c.key+"',this.value)\" style='width:56px;padding:.2rem;text-align:center;background:var(--sur3);border:1px solid var(--bd);border-radius:5px;color:var(--tx2);font-size:.68rem'></div>"+
        "<div style='text-align:center;flex-shrink:0'><div style='font-size:.5rem;color:var(--tx3)'>pedir</div><input type='number' min='0' value='"+c.qty+"' onchange=\"bcAutoSetQty('"+c.key+"',this.value)\" style='width:46px;padding:.2rem;text-align:center;background:var(--gdim);border:1px solid "+col+";border-radius:5px;color:"+col+";font-weight:800;font-size:.85rem'></div>"+
        "<button onclick=\"bcAutoQuitarLinea('"+c.key+"',this)\" title='Quitar del pedido' style='background:transparent;border:none;color:var(--red);cursor:pointer;font-size:.8rem;flex-shrink:0;padding:.1rem .25rem'>&#10006;</button>"+
      "</div>";
    });
    html+="</div>";
  });

  if(sinProv.length){
    html+="<div style='background:rgba(240,160,32,.06);border:1px solid rgba(240,160,32,.3);border-radius:10px;padding:.7rem'>"+
      "<div style='font-size:.7rem;font-weight:700;color:#f0a020;margin-bottom:.3rem'>⚠️ "+sinProv.length+" que conviene pedir NO están en las listas cargadas</div>";
    sinProv.slice(0,20).forEach(function(x){
      var nom=((x.p.nombre||'').indexOf(' - ')>-1?(x.p.nombre||'').split(' - ')[1]:(x.p.nombre||''))+_bcSufMl(x.p);
      html+="<div style='font-size:.63rem;color:var(--tx2);padding:.1rem 0'>• "+_admEsc(nom)+" <span style='color:var(--tx3)'>("+x.sugerido+" u)</span></div>";
    });
    if(sinProv.length>20) html+="<div style='font-size:.58rem;color:var(--tx3);margin-top:.2rem'>… y "+(sinProv.length-20)+" más</div>";
    html+="</div>";
  }
  cont.innerHTML=html;
}

function _bcAutoFindByKey(key){
  var d=window._bcPedidoAutoData||{}, found=null;
  Object.keys(d).forEach(function(prov){ d[prov].forEach(function(c){ if(c.key===key) found=c; }); });
  return found;
}
function _bcAutoActualizarTotales(){
  var d=window._bcPedidoAutoData||{}, gen=0, unid=0;
  Object.keys(d).forEach(function(prov){
    var t=0; d[prov].forEach(function(c){ t+=c.qty*(c.precio||0); unid+=c.qty; });
    gen+=t;
    var el=document.getElementById('bcAutoTotProv_'+prov.replace(/[^A-Za-z0-9]/g,'')); if(el)el.textContent=_bcFmtU(t);
  });
  var g=document.getElementById('bcAutoTotalGen'); if(g)g.textContent=_bcFmtU(gen);
  var u=document.getElementById('bcAutoUnid'); if(u)u.textContent=unid;
}
function bcAutoSetQty(key,val){ var c=_bcAutoFindByKey(key); if(c){ c.qty=Math.max(0,parseInt(val)||0); _bcAutoActualizarTotales(); } }
function bcAutoQuitarLinea(key,btn){
  var c=_bcAutoFindByKey(key); if(c) c.qty=0;
  _bcAutoActualizarTotales();
  var fila=btn; while(fila && !(fila.getAttribute && fila.getAttribute('data-afila'))) fila=fila.parentElement;
  if(fila) fila.style.display='none';
}
function bcAutoSetPrecio(key,val){ var c=_bcAutoFindByKey(key); if(c){ c.precio=Math.max(0,parseFloat(val)||0); _bcAutoActualizarTotales(); } }

function bcRepoCargarProv(prov){
  var data=(window._bcPedidoAutoData||{})[prov];
  if(!data||!data.length){ if(typeof toast==='function')toast('Nada para cargar','twarn'); return; }
  // 2026-12-23: el precio editado en el plan va a la línea del pedido (antes se le pisaba a la lista para siempre)
  var _r=_bcCargarTanda(function(cargar){ data.forEach(function(c){ if(c.qty>0) cargar(c.op, c.qty, c.precio); }); });
  if(typeof toast==='function')toast('Cargadas '+_r.ok+' líneas al pedido de '+prov+_r.txt+' — revisalas en su pestaña y confirmá','tok',6000);
}

function bcRepoCargarTodo(){
  var porProv=window._bcPedidoAutoData||{};
  var provs=Object.keys(porProv);
  if(!provs.length){ if(typeof toast==='function')toast('Nada para cargar','twarn'); return; }
  var _r=_bcCargarTanda(function(cargar){ provs.forEach(function(prov){ (porProv[prov]||[]).forEach(function(c){ if(c.qty>0) cargar(c.op, c.qty, c.precio); }); }); });
  if(typeof toast==='function')toast('¡Listo! '+_r.ok+' líneas cargadas en '+provs.length+' proveedor(es)'+_r.txt+'. Revisá cada pestaña y confirmá.','tok',6000);
}



function bcToggleReposicion(){
  _bcRepo.abierto=!_bcRepo.abierto;
  try{ localStorage.setItem('bcRepoAbierto', _bcRepo.abierto?'1':'0'); }catch(e){}
  var body=document.getElementById('bcRepoBody');
  var chev=document.getElementById('bcRepoChevron');
  if(body) body.style.display=_bcRepo.abierto?'block':'none';
  if(chev) chev.style.transform=_bcRepo.abierto?'rotate(180deg)':'';
  if(_bcRepo.abierto){
    var cont=document.getElementById('bcRepoContent');
    if(cont && !window._bcVentasAgg) cont.innerHTML="<div class='loading'><div class='spin'></div>Analizando ventas y stock...</div>";
    _bcCargarVentasRepo(function(){ bcRenderReposicion(); });
  }
}
// Restaura el panel de Reposición según cómo lo dejaste la última vez (abierto/cerrado).
function _bcRepoRestaurar(){
  var pref='0'; try{ pref=localStorage.getItem('bcRepoAbierto')||'0'; }catch(e){}
  if(pref==='1'){
    _bcRepo.abierto=true;
    var body=document.getElementById('bcRepoBody'); if(body)body.style.display='block';
    var chev=document.getElementById('bcRepoChevron'); if(chev)chev.style.transform='rotate(180deg)';
    var cont=document.getElementById('bcRepoContent'); if(cont && !window._bcVentasAgg) cont.innerHTML="<div class='loading'><div class='spin'></div>Analizando ventas y stock...</div>";
    if(typeof _bcCargarVentasRepo==='function') _bcCargarVentasRepo(function(){ bcRenderReposicion(); });
  } else {
    _bcRepoActualizarMini();
  }
}
// Badge de quiebres en el menú lateral (recordatorio de que hay que revisar compras).
function _bcSetMenuBadge(n){
  var b=document.getElementById('bcMenuBadge'); if(!b) return;
  if(n>0){ b.textContent=n>99?'99':String(n); b.style.display='inline-flex'; }
  else { b.style.display='none'; }
}
// Al cargar, mostrar el último conteo conocido de quiebres (instantáneo, sin consultar).
try{ setTimeout(function(){ var n=parseInt(localStorage.getItem('bcQuiebresCount')||'0')||0; if(typeof _bcSetMenuBadge==='function')_bcSetMenuBadge(n); },1800); }catch(e){}
function bcRepoSet(campo,val){
  _bcRepo[campo]=val;
  clearTimeout(window._bcRepoTimer);
  window._bcRepoTimer=setTimeout(bcRenderReposicion, campo==='q'?180:0);
}

function bcRenderReposicion(){
  var cont=document.getElementById('bcRepoContent'); if(!cont) return;
  var resEl=document.getElementById('bcRepoResumen');
  var all=_bcCalcReposicion();
  var sugProvsLoaded=Object.keys(bcProveedores||{}).length>0;
  var provIdx=sugProvsLoaded?_bcGetProvIdxCached():{};
  // Si el cruce con proveedores todavía se está calculando en segundo plano, re-render una vez cuando termine.
  if(sugProvsLoaded && !window._bcFindCacheReady && !window._bcRepoReRenderPend){
    window._bcRepoReRenderPend=true;
    var _wait=setInterval(function(){
      if(window._bcFindCacheReady){ clearInterval(_wait); window._bcRepoReRenderPend=false; if(document.getElementById('bcRepoContent')){ try{bcRenderReposicion();}catch(e){} } }
    }, 1500);
  }
  // Resumen global (sobre todo lo que conviene pedir)
  var pedir=all.filter(function(x){return (x.cat==='quiebre'||x.cat==='reponer')&&x.sugerido>0;});
  var nQ=all.filter(function(x){return x.cat==='quiebre';}).length;
  var nR=all.filter(function(x){return x.cat==='reponer'&&x.sugerido>0;}).length;
  var invU=pedir.reduce(function(s,x){return s+x.sugerido*x.costoU;},0);
  var unid=pedir.reduce(function(s,x){return s+x.sugerido;},0);
  var dorm=all.filter(function(x){return x.cat==='dormido'&&x.stock>0;});
  var plataParada=dorm.reduce(function(s,x){return s+x.stock*x.costoU;},0);
  if(resEl){
    resEl.innerHTML=
      "<div style='display:flex;flex-wrap:wrap;gap:.5rem'>"+
      "<div style='flex:1;min-width:110px;background:rgba(229,72,77,.08);border:1px solid rgba(229,72,77,.35);border-radius:8px;padding:.5rem .65rem'><div style='font-size:.6rem;color:#e5484d;text-transform:uppercase;font-weight:700'>🔴 En quiebre</div><div style='font-size:1.15rem;font-weight:800;color:var(--tx)'>"+nQ+"</div></div>"+
      "<div style='flex:1;min-width:110px;background:rgba(240,160,32,.08);border:1px solid rgba(240,160,32,.35);border-radius:8px;padding:.5rem .65rem'><div style='font-size:.6rem;color:#f0a020;text-transform:uppercase;font-weight:700'>🟠 A reponer</div><div style='font-size:1.15rem;font-weight:800;color:var(--tx)'>"+nR+"</div></div>"+
      "<div style='flex:1;min-width:130px;background:rgba(99,187,106,.08);border:1px solid rgba(99,187,106,.35);border-radius:8px;padding:.5rem .65rem'><div style='font-size:.6rem;color:var(--green);text-transform:uppercase;font-weight:700'>💵 Inversión sugerida</div><div style='font-size:1.05rem;font-weight:800;color:var(--tx)'>"+_bcFmtU(invU)+"</div><div style='font-size:.58rem;color:var(--tx3)'>"+unid+" u en total</div></div>"+
      (plataParada>0?"<div style='flex:1;min-width:120px;background:var(--sur3);border:1px solid var(--bd);border-radius:8px;padding:.5rem .65rem'><div style='font-size:.6rem;color:var(--tx3);text-transform:uppercase;font-weight:700'>⚪ Plata parada</div><div style='font-size:1.05rem;font-weight:800;color:var(--tx2)'>"+_bcFmtU(plataParada)+"</div><div style='font-size:.58rem;color:var(--tx3)'>"+dorm.length+" dormidos</div></div>":"")+
      "</div>"+
      (pedir.length?("<div style='display:flex;gap:.5rem;margin-top:.55rem'>"+
        (sugProvsLoaded?"<button onclick='_bcRepoAgregarTodo()' title='Agrega todos los urgentes que estén en tus listas, cada uno al proveedor más barato' style='flex:1;background:var(--accbg);color:#1a1200;border:none;border-radius:8px;padding:.6rem;font-size:.8rem;font-weight:800;cursor:pointer'>➕ Agregar todo ("+pedir.length+")</button>":"")+
        "<button onclick='_bcRepoCopiarLista()' title='Copiar la lista de compra como texto' style='"+(sugProvsLoaded?"":"flex:1;")+"background:var(--sur3);border:1px solid var(--bd);color:var(--tx);border-radius:8px;padding:.6rem .8rem;font-size:.78rem;font-weight:700;cursor:pointer;white-space:nowrap'>📋 Copiar lista</button>"+
      "</div>"+(sugProvsLoaded?"":"<div style='margin-top:.4rem;font-size:.64rem;color:var(--tx3);text-align:center'>Cargá una lista de proveedor para agregar con un toque</div>")):"");
  }
  // Filtro de vista
  var q=(_bcRepo.q||'').toLowerCase().trim();
  var lista=all.filter(function(x){
    if(q){ if((x.p.nombre||'').toLowerCase().indexOf(q)<0 && (x.p.empresa||'').toLowerCase().indexOf(q)<0) return false; }
    if(_bcRepo.filtro==='pedir') return (x.cat==='quiebre'||x.cat==='reponer')&&x.sugerido>0;
    if(_bcRepo.filtro==='quiebre') return x.cat==='quiebre';
    if(_bcRepo.filtro==='dormido') return x.cat==='dormido'&&x.stock>0;
    return x.velMes>0 || x.sugerido>0; // todos = relevantes
  });
  // Ocultar los que marcaste como "no mostrar" (por 15 días)
  var _ign=_bcRepoIgnorarGet(); var _nIgn=0;
  lista=lista.filter(function(x){ if(_ign[x.p.id]){ _nIgn++; return false; } return true; });
  if(!lista.length){ cont.innerHTML="<div class='empty' style='margin-top:.5rem'>No hay productos en este filtro"+(_nIgn>0?" ("+_nIgn+" ocultados · <a onclick='_bcRepoLimpiarIgnorados()' style='color:var(--acc);cursor:pointer;text-decoration:underline'>mostrar</a>)":"")+". Probá cambiar la ventana o mostrar «Todos».</div>"; return; }
  var COLORS={quiebre:'#e5484d',reponer:'#f0a020',aire:'#3fae74',dormido:'#8a8a8a'};
  var LABELS={quiebre:'🔴 Quiebre',reponer:'🟠 Reponer',aire:'🟢 Con aire',dormido:'⚪ Dormido'};
  var html="<div style='font-size:.62rem;color:var(--tx3);margin:.3rem 0 .5rem'>Mostrando "+lista.length+" producto(s) · ordenados por prioridad"+(_nIgn>0?" · "+_nIgn+" ocultado(s) <a onclick='_bcRepoLimpiarIgnorados()' style='color:var(--acc);cursor:pointer;text-decoration:underline'>mostrar</a>":"")+"</div>";
  lista.slice(0,120).forEach(function(x){
    var p=x.p, col=COLORS[x.cat];
    var br=(p.nombre||'').indexOf(' - ')>-1?(p.nombre||'').split(' - ')[0]:(p.empresa||'');
    var sn=(br?(p.nombre||'').replace(br+' - ',''):(p.nombre||''))+_bcSufMl(p);
    var catTxt=(p.cat_catalogo||p.cat||'-');
    var chips='';
    if(x.tend===1) chips+="<span style='font-size:.58rem;background:rgba(229,72,77,.12);color:#e5484d;padding:.05rem .35rem;border-radius:8px;font-weight:700'>🔥 Acelerando</span> ";
    if(x.tend===-1) chips+="<span style='font-size:.58rem;background:var(--sur3);color:var(--tx3);padding:.05rem .35rem;border-radius:8px'>❄️ Bajando</span> ";
    if(x.yaPed>0) chips+="<span style='font-size:.58rem;background:rgba(80,180,100,.14);color:var(--green);padding:.05rem .35rem;border-radius:8px;font-weight:700'>🛒 "+x.yaPed+" ya en el pedido</span> ";
    if(x.esperando) chips+="<span style='font-size:.58rem;background:rgba(0,180,216,.12);color:#00b4d8;padding:.05rem .35rem;border-radius:8px;font-weight:700'>⏳ "+x.reserva+" esperando</span> ";
    if(x.nuevoPega) chips+="<span style='font-size:.58rem;background:rgba(123,97,255,.12);color:#7b61ff;padding:.05rem .35rem;border-radius:8px;font-weight:700'>🆕 Nuevo que pega</span> ";
    if(x.margenAlto) chips+="<span style='font-size:.58rem;background:rgba(99,187,106,.12);color:var(--green);padding:.05rem .35rem;border-radius:8px;font-weight:700'>💎 "+Math.round(x.rM)+"% margen</span> ";
    var cob = x.cobViaje>=9999?'∞':(x.cobViaje<1?'<1':Math.round(x.cobViaje))+'d';
    var sugBadge = x.sugerido>0
      ? "<div style='text-align:center;flex-shrink:0'><div style='font-size:.55rem;color:var(--tx3);text-transform:uppercase'>Pedir</div><div style='font-size:1.25rem;font-weight:800;color:"+col+";line-height:1'>"+x.sugerido+"</div><div style='font-size:.52rem;color:var(--tx3)'>unidades</div></div>"
      : "<div style='text-align:center;flex-shrink:0;opacity:.6'><div style='font-size:.7rem;color:var(--green)'>✓ ok</div></div>";
    // Fila accionable: de qué proveedor (más barato) comprarlo + botón agregar.
    var provRow='';
    if(sugProvsLoaded && x.sugerido>0){
      var provs=(provIdx[p.id]||[]).slice().sort(function(a,b){return (a.precio||1e9)-(b.precio||1e9);});
      if(provs.length){
        var best=provs[0];
        provRow="<div style='display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin-top:.45rem;padding-top:.4rem;border-top:1px dashed var(--bd)'>"+
          "<div style='font-size:.66rem;color:var(--tx2);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'>🛒 más barato: <b style='color:var(--tx)'>"+_admEsc(best.prov)+"</b> · <b style='color:var(--green)'>"+_bcFmtU(best.precio)+"</b>"+(provs.length>1?" <span style='color:var(--tx3)'>(+"+(provs.length-1)+" prov.)</span>":"")+"</div>"+
          "<button onclick='_bcRepoAgregar("+p.id+","+x.sugerido+")' style='flex-shrink:0;background:var(--accbg);color:#1a1200;border:none;border-radius:7px;padding:.32rem .65rem;font-size:.68rem;font-weight:800;cursor:pointer'>➕ "+x.sugerido+"u</button>"+
        "</div>";
      } else {
        provRow="<div style='margin-top:.45rem;padding-top:.4rem;border-top:1px dashed var(--bd);font-size:.63rem;color:var(--tx3)'>⚠️ no está en tus listas de proveedor cargadas</div>";
      }
    }
    html+=
      "<div style='background:var(--sur);border:1px solid var(--bd);border-left:3px solid "+col+";border-radius:9px;padding:.55rem .7rem;margin-bottom:.45rem'>"+
        "<div style='display:flex;gap:.6rem;align-items:center'>"+
        "<div style='flex:1;min-width:0'>"+
          "<div style='display:flex;align-items:center;gap:.4rem;flex-wrap:wrap'>"+
            "<span style='font-size:.55rem;font-weight:800;color:"+col+";background:"+col+"22;padding:.08rem .4rem;border-radius:6px;white-space:nowrap'>"+LABELS[x.cat]+"</span>"+
            "<span style='font-size:.82rem;font-weight:700;color:var(--tx);overflow:hidden;text-overflow:ellipsis'>"+_admEsc(sn)+"</span>"+
            "<button onclick='_bcRepoIgnorar("+p.id+")' title='Ocultar de reposición por 15 días' style='margin-left:auto;background:transparent;border:none;color:var(--tx3);cursor:pointer;font-size:.82rem;line-height:1;flex-shrink:0;padding:.05rem .3rem'>✕</button>"+
          "</div>"+
          "<div style='font-size:.62rem;color:var(--tx3);margin-top:.15rem'>"+_admEsc(br)+"</div>"+
          "<div style='display:flex;flex-wrap:wrap;gap:.15rem .7rem;margin-top:.35rem;font-size:.66rem;color:var(--tx2)'>"+
            "<span title='Categoría'>🏷 <b style='color:var(--tx)'>"+_admEsc(catTxt)+"</b></span>"+
            "<span title='Stock libre (descontada la reserva)'>📦 <b style='color:var(--tx)'>"+x.libre+"</b> libre</span>"+
            "<span title='En viaje'>✈️ <b style='color:var(--tx)'>"+x.viaje+"</b></span>"+
            "<span title='Velocidad de venta'>⚡ <b style='color:var(--tx)'>"+(x.velMes>=10?Math.round(x.velMes):x.velMes.toFixed(1))+"</b> u/mes</span>"+
            "<span title='Días que dura el stock (contando lo que viaja)'>⏳ <b style='color:"+col+"'>"+cob+"</b></span>"+
            "<span title='Costo unitario'>💲 <b style='color:var(--tx)'>"+_bcFmtU(x.costoU)+"</b></span>"+
          "</div>"+
          (chips?"<div style='margin-top:.35rem;display:flex;flex-wrap:wrap;gap:.25rem'>"+chips+"</div>":"")+
        "</div>"+
        sugBadge+
        "</div>"+
        provRow+
      "</div>";
  });
  if(lista.length>120) html+="<div style='font-size:.62rem;color:var(--tx3);text-align:center;margin-top:.3rem'>… y "+(lista.length-120)+" más (afiná con el buscador o el filtro)</div>";
  cont.innerHTML=html;
  // resumen mini en el header
  var mini=document.getElementById('bcRepoResumenMini');
  if(mini) mini.innerHTML=nQ>0?("<b style='color:#e5484d'>"+nQ+" en quiebre</b> · "+nR+" a reponer · inversión "+_bcFmtU(invU)):(nR+" a reponer · inversión sugerida "+_bcFmtU(invU));
}


function bcRenderMain(){
  var keys=Object.keys(bcProveedores);
  var mv=document.getElementById('bcMainView');
  if(!mv) return;
  if(!keys.length){mv.style.display='none';return;}
  mv.style.display='block';

  // Build tabs
  var tabsEl=document.getElementById('bcTabsProvs');
  if(tabsEl){
    tabsEl.innerHTML=keys.map(function(k,i){
      return '<div class="bc-tab" data-prov-idx="'+i+'" '+
        'style="padding:.45rem .8rem;cursor:pointer;font-size:.73rem;border-bottom:2px solid transparent;color:var(--tx3);margin-bottom:-2px;white-space:nowrap">'+
        '&#128203; '+k+'</div>';
    }).join('');
    // Bind via delegation — avoids quote-escaping issues with prov names
    tabsEl.onclick=function(e){
      var t=e.target.closest('[data-prov-idx]');
      if(!t) return;
      var idx=parseInt(t.dataset.provIdx);
      var nombre=Object.keys(bcProveedores)[idx];
      if(nombre) bcSetTabLista(nombre, t);
    };
  }

  // Show/hide comparar tab based on provider count
  var cmpTab=document.getElementById('bctab-comparar');
  if(cmpTab) cmpTab.style.display=keys.length>=2?'':'none';
  // Show rec + cruzados tabs whenever any provider is loaded
  var recTab=document.getElementById('bctab-recomendaciones');
  if(recTab) recTab.style.display=keys.length?'block':'none';
  var cruzTab=document.getElementById('bctab-cruzados');
  if(cruzTab) cruzTab.style.display=keys.length?'block':'none';
  var busqTab=document.getElementById('bctab-busqueda');
  if(busqTab) busqTab.style.display=keys.length?'block':'none';

  // Auto-select tab — restaurar la última solapa abierta de este borrador (MEJORA 2026-06)
  var _saved=_bcGetLastTab();
  if(_saved && _saved.tab==='lista' && _saved.prov && keys.indexOf(_saved.prov)>=0){
    var _tEl=tabsEl?tabsEl.querySelector('[data-prov-idx="'+keys.indexOf(_saved.prov)+'"]'):null;
    bcSetTabLista(_saved.prov, _tEl);
  } else if(_saved && _saved.tab && _saved.tab!=='lista' && document.getElementById('bctab-'+_saved.tab) && document.getElementById('bctab-'+_saved.tab).style.display!=='none'){
    bcSetTab(_saved.tab, document.getElementById('bctab-'+_saved.tab));
  } else if(keys.length===1){
    var firstTab=tabsEl?tabsEl.querySelector('[data-prov-idx="0"]'):null;
    bcSetTabLista(keys[0], firstTab);
  } else {
    bcSetTab('comparar', document.getElementById('bctab-comparar'));
  }
  bcRenderFloating();
}

function _bcSaveLastTab(tab,prov){ try{ localStorage.setItem('bcLastTab_'+(activeDraftId||'default'), JSON.stringify({tab:tab,prov:prov||null})); }catch(e){} }
function _bcGetLastTab(){ try{ var s=localStorage.getItem('bcLastTab_'+(activeDraftId||'default')); return s?JSON.parse(s):null; }catch(e){ return null; } }
// Render de la Comparativa SIN congelar: si la caché de matches todavía se está calculando
// en 2do plano (warm), muestra "Analizando..." y renderiza recién cuando está lista (rápido, ~60ms).
// Evita el matching difuso en frío de miles de items al abrir.
function _bcRenderComparativaLazy(){
  var cont=document.getElementById('bcCompareContent');
  if(window._bcFindCacheReady){
    setTimeout(function(){ if(bcCurrentTab==='comparar'){ try{bcRenderComparativa();}catch(e){} } }, 20);
    return;
  }
  if(cont) cont.innerHTML='<div class="loading" style="padding:1.6rem;text-align:center;color:var(--tx3)"><div class="spin"></div>Analizando las listas… (unos segundos la primera vez)</div>';
  if(typeof bcWarmMatchCache==='function') bcWarmMatchCache();
  if(window._bcCmpWaitTimer) clearInterval(window._bcCmpWaitTimer);
  var _tries=0;
  window._bcCmpWaitTimer=setInterval(function(){
    _tries++;
    if(window._bcFindCacheReady || _tries>40){ // listo, o safety a los ~16s
      clearInterval(window._bcCmpWaitTimer); window._bcCmpWaitTimer=null;
      if(bcCurrentTab==='comparar' && document.getElementById('bcCompareContent')){ try{bcRenderComparativa();}catch(e){} }
    }
  }, 400);
}
function bcSetTab(tab, el){
  bcCurrentTab=tab;
  _bcSaveLastTab(tab,null);
  document.querySelectorAll('.bc-tab').forEach(function(t){
    t.style.borderBottomColor='transparent';t.style.color='var(--tx3)';
  });
  if(el){el.style.borderBottomColor='var(--acc)';el.style.color='var(--acc)';}
  // FIX (2026-05-12): ocultar TODAS las views primero, luego mostrar la correcta
  document.getElementById('bcViewComparar').style.display='none';
  document.getElementById('bcViewLista').style.display='none';
  var _rv=document.getElementById('bcViewRecomendaciones');
  if(_rv) _rv.style.display='none';
  var _cv=document.getElementById('bcViewCruzados');
  if(_cv) _cv.style.display='none';
  var _bv=document.getElementById('bcViewBusqueda');
  if(_bv) _bv.style.display='none';

  if(tab==='comparar'){
    document.getElementById('bcViewComparar').style.display='block';
    _bcRenderComparativaLazy();
  } else if(tab==='recomendaciones'){
    if(_rv) _rv.style.display='block';
    bcRenderRecomendaciones();
  } else if(tab==='cruzados'){
    if(_cv) _cv.style.display='block';
    bcRenderCruzados();
  } else if(tab==='busqueda'){
    if(_bv) _bv.style.display='block';
    bcRenderBusqueda();
  }
}

function bcSetTabLista(nombre, el){
  bcCurrentTab='lista';
  bcCurrentProv=nombre;
  _bcSaveLastTab('lista',nombre);
  document.querySelectorAll('.bc-tab').forEach(function(t){
    t.style.borderBottomColor='transparent';t.style.color='var(--tx3)';
  });
  if(el){el.style.borderBottomColor='var(--acc)';el.style.color='var(--acc)';}
  // FIX (2026-05-12): ocultar TODAS las otras views, no solo comparar
  document.getElementById('bcViewComparar').style.display='none';
  var _rv2=document.getElementById('bcViewRecomendaciones');
  if(_rv2) _rv2.style.display='none';
  var _cv2=document.getElementById('bcViewCruzados');
  if(_cv2) _cv2.style.display='none';
  var _bv2=document.getElementById('bcViewBusqueda');
  if(_bv2) _bv2.style.display='none';
  document.getElementById('bcViewLista').style.display='block';
  try{
    bcRenderListaCompleta(nombre);
  }catch(e){
    console.error("bcRenderListaCompleta error:",e);
    var w=document.getElementById('bcListaContent');
    if(w)w.innerHTML="<div style='padding:1rem;color:var(--red)'>Error: "+e.message+"</div>";
  }
}

// ── COMPARATIVA ─────────────────────────────────────────────────
// MEJORA (2026-05-12): comparar todos contra todos (no solo el más grande
// como base), soporte de matches manuales, threshold parcial visible.
// MEJORA 2026-06: PICKER manual — buscar en la lista del proveedor y equiparar a mano.
// mode='comp' (comparador, key=baseNorm) | 'cruz' (datos cruzados, key=prodId)
function _bcPickerStoreKey(ctx){ return ctx.mode==='comp' ? (ctx.key+'@@'+ctx.prov) : ('cruz#'+ctx.key+'@@'+ctx.prov); }
function bcAbrirCrossPicker(mode, key, prov){
  window._bcPickerCtx = {mode:mode, key:key, prov:prov};
  var ov=document.getElementById('bcCrossPickerOv');
  if(!ov){
    ov=document.createElement('div');
    ov.id='bcCrossPickerOv';
    ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:99999;display:flex;align-items:center;justify-content:center;padding:1rem';
    ov.onclick=function(e){ if(e.target===ov) bcCerrarCrossPicker(); };
    ov.innerHTML='<style>#bcCrossPickerOv .bcPickItem{padding:.5rem .6rem;border-radius:8px;cursor:pointer;display:flex;justify-content:space-between;gap:.55rem;align-items:center;margin-bottom:.22rem;border:1px solid transparent}#bcCrossPickerOv .bcPickItem:hover{background:var(--sur2)}#bcCrossPickerOv .bcPickItem.sel{border-color:#22c55e;background:rgba(34,197,94,.15)}#bcCrossPickerOv .bcPickItem .nm{font-size:.76rem;color:var(--tx);line-height:1.2}#bcCrossPickerOv .bcPickItem .pr{font-size:.76rem;font-weight:700;color:var(--acc);white-space:nowrap}</style><div style="background:var(--sur,#1a1a1a);border:1px solid var(--bd);border-radius:14px;max-width:520px;width:100%;max-height:82vh;display:flex;flex-direction:column;box-shadow:0 14px 50px rgba(0,0,0,.55);overflow:hidden">'+
      '<div style="padding:.85rem 1rem;border-bottom:1px solid var(--bd);display:flex;align-items:center;gap:.55rem">'+
        '<span style="font-size:1.15rem">🔍</span>'+
        '<div style="flex:1;min-width:0"><div id="bcPickerTitle" style="font-weight:700;color:var(--tx);font-size:.92rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></div>'+
        '<div id="bcPickerSub" style="font-size:.66rem;color:var(--tx3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></div></div>'+
        '<span onclick="bcCerrarCrossPicker()" style="cursor:pointer;font-size:1.25rem;color:var(--tx3);padding:.1rem .3rem">✕</span>'+
      '</div>'+
      '<div style="padding:.7rem 1rem .45rem"><input type="text" id="bcPickerSearch" placeholder="Escribí para buscar en la lista del proveedor..." oninput="bcCrossPickerFilterDebounced()" autocomplete="off" style="width:100%;padding:.5rem .75rem;background:var(--sur2);border:1px solid var(--bd);border-radius:9px;color:var(--tx);font-size:.82rem;box-sizing:border-box"></div>'+
      '<div id="bcPickerActions" style="padding:0 1rem .55rem;display:flex;gap:.45rem;flex-wrap:wrap"></div>'+
      '<div id="bcPickerList" style="flex:1;overflow-y:auto;padding:0 .7rem 1rem"></div>'+
    '</div>';
    document.body.appendChild(ov);
  }
  ov.style.display='flex';
  var titEl=document.getElementById('bcPickerTitle'), subEl=document.getElementById('bcPickerSub');
  titEl.textContent='Elegir producto de '+prov;
  if(mode==='comp'){ subEl.textContent='Para equiparar con esta fila del comparador'; }
  else { var pp=(prods||[]).find(function(x){return String(x.id)===String(key);}); subEl.textContent=pp?('Equiparar con: '+_genTxt(pp)+(_catKey(pp)?'['+_catKey(pp)+'] ':'')+(pp.empresa?pp.empresa+' ':'')+_prodMl(pp)):'Equiparar con nuestro producto'; }
  var actEl=document.getElementById('bcPickerActions');
  actEl.innerHTML=
    '<button onclick="bcCrossPickNone()" style="flex:1;min-width:130px;padding:.45rem;background:rgba(248,113,113,.12);border:1px solid rgba(248,113,113,.4);border-radius:8px;color:#f87171;font-size:.72rem;cursor:pointer;font-weight:600">❌ No lo tiene</button>'+
    '<button onclick="bcCrossPickAuto()" style="flex:1;min-width:130px;padding:.45rem;background:var(--sur2);border:1px solid var(--bd);border-radius:8px;color:var(--tx2);font-size:.72rem;cursor:pointer">↺ Volver a automático</button>';
  document.getElementById('bcPickerSearch').value='';
  // Target para ordenar por PARECIDO (la fila del comparador o el producto del catálogo)
  if(mode==='comp'){ window._bcPickerTarget=bcNorm(key||''); }
  else { var _pp=(prods||[]).find(function(x){return String(x.id)===String(key);}); window._bcPickerTarget=_pp?bcNorm((_pp.empresa||'')+' '+(_pp.nombre||'')):''; }
  // Pre-cálculo de la lista del proveedor UNA sola vez (rápido al tipear)
  window._bcPickerItems = (bcProveedores[prov]||[]).map(function(it,ii){
    var nm=it.nombre_proveedor||'';
    return {ii:ii, nrm:(it.nombre_norm||bcNorm(nm)), titled:bcTitleCase(nm), price:(it.precio_usd||0)};
  });
  bcCrossPickerRender();
  setTimeout(function(){var s=document.getElementById('bcPickerSearch');if(s)s.focus();},60);
}
function bcCrossPickerFilterDebounced(){
  clearTimeout(window._bcPickerTimer);
  window._bcPickerTimer=setTimeout(bcCrossPickerRender, 130);
}
function bcCerrarCrossPicker(){ var ov=document.getElementById('bcCrossPickerOv'); if(ov) ov.style.display='none'; }
function bcCrossPickerRender(){
  var ctx=window._bcPickerCtx||{}; var list=document.getElementById('bcPickerList'); if(!list) return;
  var q=bcNorm((document.getElementById('bcPickerSearch')||{}).value||'');
  var qw=q.split(' ').filter(function(w){return w.length>=1;});
  var items=window._bcPickerItems||[];
  var arr;
  if(!qw.length){
    // Sin texto: ordenar por PARECIDO a lo que estás macheando (más parecidos arriba).
    var tgt=window._bcPickerTarget||'';
    arr = tgt ? items.slice().sort(function(a,b){ return (bcSim(tgt,b.nrm)||0)-(bcSim(tgt,a.nrm)||0); }) : items;
  }
  else {
    // Compuesta: todas las palabras escritas presentes; ordenadas por similitud (más parecidas arriba)
    arr = items.filter(function(o){ return qw.every(function(w){ return o.nrm.indexOf(w)>=0; }); });
    if(arr.length){ arr = arr.slice().sort(function(a,b){ return (bcSim(q,b.nrm)||0)-(bcSim(q,a.nrm)||0); }); }
    else {
      // Respaldo difuso: si no hay coincidencia exacta de palabras, mostrar los más parecidos
      arr = items.map(function(o){ return {o:o,s:bcSim(q,o.nrm)||0}; })
                 .filter(function(x){ return x.s>=0.3; })
                 .sort(function(a,b){ return b.s-a.s; })
                 .slice(0,50).map(function(x){ return x.o; });
    }
  }
  var curVal=(window._bcManualMatches||{})[_bcPickerStoreKey(ctx)];
  if(!arr.length){ list.innerHTML='<div style="padding:1.2rem;text-align:center;color:var(--tx3);font-size:.78rem">Sin resultados</div>'; return; }
  var LIM=80, h='';
  arr.slice(0,LIM).forEach(function(o){
    var sel=(typeof curVal==='string' && curVal===o.nrm);
    // 🛠️ 2026-08 AUDITORÍA: pasar el ÍNDICE, no el string — antes se borraban los apóstrofes
    // (Bade'e, L'Interdit) y la clave guardada nunca coincidía: el macheo manual "no hacía nada"
    h+='<div class="bcPickItem'+(sel?' sel':'')+'" onclick="bcCrossPickItem('+o.ii+')">'+
      '<span class="nm">'+(sel?'✅ ':'')+_esc(o.titled)+'</span>'+
      '<span class="pr">u$d '+o.price.toFixed(2)+'</span>'+
    '</div>';
  });
  if(arr.length>LIM) h+='<div style="padding:.5rem;text-align:center;color:var(--tx3);font-size:.66rem">Mostrando '+LIM+' de '+arr.length+'. Seguí escribiendo para afinar.</div>';
  list.innerHTML=h;
}
function bcCrossPickItem(ii){
  // 🛠️ 2026-08 AUDITORÍA: recibe el índice y resuelve el nombre EXACTO del ítem (con
  // apóstrofes y todo) — así la clave guardada coincide con la que compara bcGetMatches.
  var o=(window._bcPickerItems||[])[ii];
  var norm=o?o.nrm:(typeof ii==='string'?ii:null); // string = compat con llamadas viejas
  if(norm==null){ toast('No se pudo identificar el producto','twarn'); return; }
  var ctx=window._bcPickerCtx||{}; window._bcManualMatches=window._bcManualMatches||{};
  window._bcManualMatches[_bcPickerStoreKey(ctx)]=norm;
  _bcAfterCrossPick(ctx,'Equiparado a mano ✓');
}
function bcCrossPickNone(){
  var ctx=window._bcPickerCtx||{}; window._bcManualMatches=window._bcManualMatches||{};
  window._bcManualMatches[_bcPickerStoreKey(ctx)]=-1;
  _bcAfterCrossPick(ctx,'Marcado: no lo tiene');
}
function bcCrossPickAuto(){
  var ctx=window._bcPickerCtx||{}; window._bcManualMatches=window._bcManualMatches||{};
  delete window._bcManualMatches[_bcPickerStoreKey(ctx)]; _bcMatchOlvidar(_bcPickerStoreKey(ctx));
  _bcAfterCrossPick(ctx,'Volvió a automático');
}
function _bcAfterCrossPick(ctx,msg){
  if(typeof bcSaveCrossReject==='function') bcSaveCrossReject();
  bcMatchCache=null;
  bcCerrarCrossPicker();
  if(typeof toast==='function') toast(msg||'Guardado','tok');
  if(ctx.mode==='comp'){
    if(typeof bcRenderComparativa==='function') bcRenderComparativa();
    // 🆕 2026-08: seguir a la fila — si al machear cambió de sección, la pantalla la busca
    // y la resalta un momento, así no "desaparece" de la vista.
    setTimeout(function(){ _bcFlashRow(ctx.key); }, 60);
  }
  else { if(typeof bcRenderCruzadosTable==='function') bcRenderCruzadosTable(); }
}
// Busca la fila del comparador por su nombre normalizado, la centra en pantalla y la resalta.
function _bcFlashRow(norm){
  try{
    var el=document.querySelector('tr[data-bcnorm="'+String(norm||'').replace(/["\\]/g,'')+'"]');
    if(!el) return;
    el.scrollIntoView({block:'center'});
    var prev=el.style.outline;
    el.style.outline='2px solid var(--acc)'; el.style.outlineOffset='-2px'; el.style.transition='outline-color .4s';
    setTimeout(function(){ el.style.outlineColor='transparent'; setTimeout(function(){ el.style.outline=prev||''; },450); }, 1400);
  }catch(e){}
}

// MEJORA 2026-06: descartar (toggle) un proveedor para un producto del catálogo en datos cruzados
function bcCruzDescartar(prodId, prov){
  window._bcManualMatches=window._bcManualMatches||{};
  var key='cruz#'+prodId+'@@'+prov;
  if(window._bcManualMatches[key]===-1){ delete window._bcManualMatches[key]; _bcMatchOlvidar(key); if(typeof toast==='function')toast('Volvió a automático','tok'); }
  else { window._bcManualMatches[key]=-1; if(typeof toast==='function')toast('Descartado — queda guardado','twarn'); }
  if(typeof bcSaveCrossReject==='function') bcSaveCrossReject();
  if(typeof bcRenderCruzadosTable==='function') bcRenderCruzadosTable();
}

// MEJORA 2026-06: rechazar (o re-permitir) el emparejamiento cross-proveedor de una fila del comparador
function bcRechazarCrossProv(baseNorm, prov){
  window._bcManualMatches = window._bcManualMatches || {};
  var key = baseNorm + '@@' + prov;
  if(window._bcManualMatches[key] === -1){ delete window._bcManualMatches[key]; _bcMatchOlvidar(key); toast('Reactivado el match automático','tok'); }
  else { window._bcManualMatches[key] = -1; toast('Quitado — queda guardado','twarn'); }
  bcMatchCache = null;
  bcSaveCrossReject();
  if(typeof bcRenderComparativa==='function') bcRenderComparativa();
}
// PERSISTENCIA UNIFICADA (2026-07): un solo objeto (bcManualMatches === window._bcManualMatches)
// y un solo registro en Supabase (__matches__global). Antes se pisaban dos registros.
// 🛡️ 2026-09-16: macheos borrados en ESTA sesión (para no resucitarlos al mezclar con la base)
window._bcMatchesBorradas=window._bcMatchesBorradas||{};
function _bcMatchOlvidar(k){ if(k) window._bcMatchesBorradas[k]=1; }
// 2026-12-23 (auditoría): se suben solo los macheos que se TOCARON en este aparato, mezclados clave por clave con lo que tiene la
// base. Antes se subía el objeto entero: un aparato con una copia vieja pisaba lo corregido en otro, al ocultar la pestaña se
// borraban de la base los macheos que había agregado otro aparato, y al cambiar de borrador ganaba la base y se perdía la
// corrección que todavía no había subido (o resucitaba un "deshacer").
window._bcMatchesBase=window._bcMatchesBase||null;   // lo último que se leyó / escribió en la base
window._bcMatchesPend=window._bcMatchesPend||(function(){ try{ return JSON.parse(localStorage.getItem('bcMatches_pend')||'{}')||{}; }catch(e){ return {}; } })();
function _bcMatchesPendGuardar(){ try{ localStorage.setItem('bcMatches_pend', JSON.stringify(window._bcMatchesPend||{})); }catch(e){} }
function _bcPersistMatches(){
  var data=window._bcManualMatches||bcManualMatches||{};
  window._bcMatchesTocados=true;
  try{bcManualMatches=data;}catch(e){}
  window._bcManualMatches=data;
  // qué cambió respecto de la base (valor nuevo, o null = se quitó)
  var base=window._bcMatchesBase||{}, pend=window._bcMatchesPend;
  Object.keys(data).forEach(function(k){ if(data[k]!==base[k]) pend[k]=data[k]; else if(pend.hasOwnProperty(k)) delete pend[k]; });
  Object.keys(base).forEach(function(k){ if(!(k in data)) pend[k]=null; });
  Object.keys(window._bcMatchesBorradas||{}).forEach(function(k){ if(!(k in data)) pend[k]=null; });
  _bcMatchesPendGuardar();
  try{localStorage.setItem('bcMatches_global',JSON.stringify(data));}catch(e){}
  try{localStorage.setItem('bcCrossReject_global',JSON.stringify(data));}catch(e){}
  // PERF: NO reseteamos toda la find cache acá (lo hace bcSetManualMatch solo para la key
  // que cambió). Reseteo global sólo en cambios de umbral / recargas masivas.
  bcMatchCache=null;
  clearTimeout(window._bcMatchSaveTimer);
  window._bcMatchSaveTimer=setTimeout(_bcMatchesSubir,700);
}
function _bcMatchesSubir(){
  var pend=window._bcMatchesPend||{}, ks=Object.keys(pend);
  if(!ks.length) return Promise.resolve();
  if(window._bcMatchesSubiendo){ window._bcMatchesOtraVez=true; return window._bcMatchesSubiendo; }
  var enviados={}; ks.forEach(function(k){ enviados[k]=pend[k]; });
  window._bcMatchesSubiendo=apiGet('bellcito_drafts','select=items&draft_id=eq.__matches__global').then(function(rows){
    if(!Array.isArray(rows)) throw new Error('no se pudo leer la base');
    var db={}; try{ db=(rows[0]&&rows[0].items)?(JSON.parse(rows[0].items)||{}):{}; }catch(e){ db={}; }
    Object.keys(enviados).forEach(function(k){ if(enviados[k]===null||enviados[k]===undefined) delete db[k]; else db[k]=enviados[k]; });
    return apiUpsert('bellcito_drafts',{draft_id:'__matches__global',label:'matches',items:JSON.stringify(db),proveedores:'{}',pedidos:'{}',updated_at:new Date().toISOString()}).then(function(){
      window._bcMatchesBase=JSON.parse(JSON.stringify(db));
      Object.keys(enviados).forEach(function(k){ if(window._bcMatchesPend[k]===enviados[k]) delete window._bcMatchesPend[k]; });
      _bcMatchesPendGuardar();
      // lo que otros aparatos agregaron también pasa a la memoria (sin pisar lo que se tocó acá mientras subía)
      var cur=window._bcManualMatches||{}, n=0;
      Object.keys(db).forEach(function(k){ if(!window._bcMatchesPend.hasOwnProperty(k) && cur[k]!==db[k]){ cur[k]=db[k]; n++; } });
      if(n){ bcManualMatches=window._bcManualMatches=cur; bcMatchCache=null; try{localStorage.setItem('bcMatches_global',JSON.stringify(cur));}catch(e){} }
    });
  }).catch(function(e){
    console.error('[bc] save matches err:',e);
    var ahora=Date.now(); if(!window._bcMatchAvisoTs || ahora-window._bcMatchAvisoTs>30000){ window._bcMatchAvisoTs=ahora; try{ toast('⚠️ No se pudieron guardar las equiparaciones en la nube (quedan en este equipo y se reintentan)','twarn',6000); }catch(_e){} }
    clearTimeout(window._bcMatchSaveTimer); window._bcMatchSaveTimer=setTimeout(_bcMatchesSubir,30000);
  }).then(function(){
    window._bcMatchesSubiendo=null;
    if(window._bcMatchesOtraVez){ window._bcMatchesOtraVez=false; _bcMatchesSubir(); }
  });
  return window._bcMatchesSubiendo;
}
function _bcLoadMatchesUnificado(){
  if(window._bcMatchesLoading) return;
  window._bcMatchesLoading=true;
  // 1) Cache local rapido (merge de ambas keys historicas)
  var local={};
  try{var a=JSON.parse(localStorage.getItem('bcMatches_global')||'{}'); if(a&&typeof a==='object')Object.assign(local,a);}catch(e){}
  try{var b=JSON.parse(localStorage.getItem('bcCrossReject_global')||'{}'); if(b&&typeof b==='object')Object.assign(local,b);}catch(e){}
  bcManualMatches=window._bcManualMatches=local;
  // 2) Supabase autoritativo: leer AMBOS registros historicos, consolidar en __matches__global
  var _leidoOk=false;
  Promise.all([
    apiGet('bellcito_drafts','select=items&draft_id=eq.__matches__global').then(function(r){_leidoOk=true;return r;}).catch(function(){return [];}),
    apiGet('bellcito_drafts','select=items&draft_id=eq.__crossreject__global').catch(function(){return [];})
  ]).then(function(res){
    // 🛡️ 2026-09-16: si la base no se pudo leer (red caída, sesión vencida), NO consolidar:
    // se usaría solo lo local (quizás vacío) y se pisarían todos los macheos guardados.
    if(!_leidoOk){ window._bcMatchesLoading=false; console.warn('[bc] matches: no se pudo leer la base, se mantiene lo local sin subir'); return; }
    var merged={}, _hayViejo=false;
    function absorb(rows){ if(Array.isArray(rows)&&rows[0]&&rows[0].items){ try{var o=JSON.parse(rows[0].items); if(o&&typeof o==='object')Object.assign(merged,o);}catch(e){} } }
    absorb(res[1]); // crossreject historico
    try{ _hayViejo=!!(Array.isArray(res[1])&&res[1][0]&&res[1][0].items&&res[1][0].items!=='{}'); }catch(e){}
    absorb(res[0]); // matches historico (gana en colision)
    window._bcMatchesBase=JSON.parse(JSON.stringify(merged));
    // 2026-12-23: lo que se tocó en este aparato y todavía no subió gana sobre la base (clave por clave); lo demás es de la base
    var _pend=window._bcMatchesPend||{};
    Object.keys(_pend).forEach(function(k){ if(_pend[k]===null||_pend[k]===undefined) delete merged[k]; else merged[k]=_pend[k]; });
    bcManualMatches=window._bcManualMatches=merged;
    try{localStorage.setItem('bcMatches_global',JSON.stringify(merged));}catch(e){}
    try{localStorage.setItem('bcCrossReject_global',JSON.stringify(merged));}catch(e){}
    if(Object.keys(_pend).length){ clearTimeout(window._bcMatchSaveTimer); window._bcMatchSaveTimer=setTimeout(_bcMatchesSubir,700); }
    // Consolidar el registro histórico viejo una sola vez (si todavía tiene algo)
    if(_hayViejo){
      apiUpsert('bellcito_drafts',{draft_id:'__matches__global',label:'matches',items:JSON.stringify(window._bcMatchesBase),proveedores:'{}',pedidos:'{}',updated_at:new Date().toISOString()}).then(function(){
        return apiUpsert('bellcito_drafts',{draft_id:'__crossreject__global',label:'crossreject',items:'{}',proveedores:'{}',pedidos:'{}',updated_at:new Date().toISOString()});
      }).catch(function(){});
    }
    window._bcMatchesLoading=false;
    if(typeof _bcResetFindCache==='function')_bcResetFindCache();
    bcMatchCache=null;
    var pg=document.getElementById('page-compras-ia');
    if(pg&&pg.style.display!=='none'&&typeof bcRenderAllViews==='function')bcRenderAllViews();
  }).catch(function(){ window._bcMatchesLoading=false; });
}
// MEJORA 2026-06: persistir los rechazos cross-proveedor (global, durable) — ahora unificado
function bcSaveCrossReject(){ _bcPersistMatches(); }
function bcLoadCrossReject(){ _bcLoadMatchesUnificado(); }

// Palabras significativas de un nombre (para indexar y acelerar el matcheo). Ignora
// concentración/tamaño/genéricas que no distinguen. Se usa SOLO para pre-filtrar candidatos.
var _BC_SIGSTOP={edp:1,edt:1,edc:1,eau:1,de:1,la:1,el:1,parfum:1,extrait:1,elixir:1,cologne:1,intense:1,extreme:1,perfume:1,spray:1,ml:1,'for':1,men:1,women:1,man:1,woman:1,fem:1,masc:1,pour:1,homme:1,femme:1,unisex:1};
function _bcSigWords(nombre){
  var out=[]; var ws=bcNorm(nombre||'').split(' ');
  for(var i=0;i<ws.length;i++){ var w=ws[i]; if(w.length>=3 && !_BC_SIGSTOP[w] && !/^\d+(ml|g|gr|oz|cc)?$/.test(w)) out.push(w); }
  return out;
}
function bcGetMatches(){
  if(bcMatchCache) return bcMatchCache;
  var keys=Object.keys(bcProveedores||{});
  if(!keys.length) return [];

  // Ordenar proveedores por cantidad de items (más grande primero)
  keys.sort(function(a,b){
    return (bcProveedores[b]||[]).length-(bcProveedores[a]||[]).length;
  });

  var simMin=(parseFloat((document.getElementById('comprasSimilitud')||{value:90}).value)||90)/100;
  // FIX (2026-05-13): threshold parcial subido a 0.75 (antes 0.50) — más estricto.
  // Y solo se usa si el usuario lo habilita (checkbox "Parciales")
  var allowParcial = !!(document.getElementById('bcAllowParcial')||{}).checked;
  var simParcial = allowParcial ? Math.min(simMin, 0.75) : simMin; // si no allow, threshold parcial = mismo que exacto (nada parcial)

  // Matches manuales del usuario (si existen): key=normalizado, val=prodId/itemKey
  var manualMatches = window._bcManualMatches || {};

  var rows = [];
  var usados = {}; // {provKey: {itemIdx: true}} para evitar matchear dos veces el mismo item
  var manualTaken = {}; // {provKey#idx: true} ítems reclamados a mano que ya vivían en otro renglón

  // PASO 1: arrancar con cada item del proveedor base
  var baseKey = keys[0];
  var baseList = bcProveedores[baseKey] || [];
  usados[baseKey] = {};
  keys.slice(1).forEach(function(k){usados[k]={};});

  // Índice palabra→índices por proveedor (para pre-filtrar candidatos y no comparar todo contra todo).
  // 🛠️ 2026-08 AUDITORÍA: se construye para TODOS los proveedores (el PASO 2 también lo usa)
  var _wIdx={};
  keys.forEach(function(ok){
    var wm={}; var list=bcProveedores[ok]||[];
    for(var oi=0;oi<list.length;oi++){
      var ws=_bcSigWords(list[oi].nombre_norm||list[oi].nombre_proveedor||'');
      for(var wi=0;wi<ws.length;wi++){ (wm[ws[wi]]=wm[ws[wi]]||[]).push(oi); }
    }
    _wIdx[ok]=wm;
  });

  baseList.forEach(function(base, bi){
    var row = {nombre: base.nombre_norm||base.nombre_proveedor, baseIdx: bi, baseKey: baseKey};
    row[baseKey] = {
      precio: base.precio_usd,
      nombre: base.nombre_proveedor,
      norm: base.nombre_norm,
      idx: bi,
      score: 1.0 // base = 100% (es él mismo)
    };
    usados[baseKey][bi] = true;
    var hasFullMatch = false, hasPartialMatch = false;

    keys.slice(1).forEach(function(ok){
      // ¿Hay match manual para este item base?
      var baseNorm = bcNorm(base.nombre_norm || base.nombre_proveedor);
      var manualKey = manualMatches[baseNorm + '@@' + ok];
      if(manualKey === -1){ return; } // rechazo manual: este proveedor NO tiene este producto

      if(manualKey !== undefined){
        // El usuario forzó qué item del otro proveedor matchea.
        // Guardado por nombre normalizado (robusto a recargas de lista); legacy: índice numérico.
        var otherItem = null, _oIdx = -1;
        if(typeof manualKey === 'string'){
          (bcProveedores[ok]||[]).some(function(it,ii){
            if((it.nombre_norm||bcNorm(it.nombre_proveedor||''))===manualKey){ otherItem=it; _oIdx=ii; return true; }
            return false;
          });
        } else {
          otherItem = (bcProveedores[ok]||[])[manualKey]; _oIdx = manualKey;
        }
        if(otherItem){
          row[ok] = {
            precio: otherItem.precio_usd,
            nombre: otherItem.nombre_proveedor,
            norm: otherItem.nombre_norm,
            idx: _oIdx,
            score: 1.0,
            manual: true
          };
          usados[ok][_oIdx] = true;
          hasFullMatch = true;
          return;
        }
      }

      // Sin manual: buscar el mejor match automático entre los no usados.
      // PERF: comparar solo candidatos que comparten alguna palabra significativa (índice).
      // Si no hay candidatos por índice, cae a scan completo (no pierde ningún match).
      var best = null, bestScore = 0;
      var _list = bcProveedores[ok]||[];
      var _baseNombre = base.nombre_norm||base.nombre_proveedor;
      function _tryOi(oi){
        if(usados[ok][oi]) return;
        var other=_list[oi]; if(!other) return;
        var s = bcSim(_baseNombre, other.nombre_norm||other.nombre_proveedor);
        if(s > bestScore){ bestScore = s; best = Object.assign({}, other, {idx: oi}); }
      }
      var _bws=_bcSigWords(_baseNombre), _cand={}, _hasCand=false, _wmap=_wIdx[ok]||{};
      for(var _wi=0;_wi<_bws.length;_wi++){ var _arr=_wmap[_bws[_wi]]; if(_arr){ _hasCand=true; for(var _z=0;_z<_arr.length;_z++)_cand[_arr[_z]]=1; } }
      if(_hasCand){ for(var _ci in _cand){ _tryOi(parseInt(_ci)); } }
      else { for(var _oi=0;_oi<_list.length;_oi++){ _tryOi(_oi); } }

      if(best && bestScore >= simMin){
        row[ok] = {
          precio: best.precio_usd,
          nombre: best.nombre_proveedor,
          norm: best.nombre_norm,
          idx: best.idx,
          score: bestScore
        };
        usados[ok][best.idx] = true;
        hasFullMatch = true;
      } else if(best && bestScore >= simParcial){
        // Match parcial: lo guardamos pero marcado para revisar
        row[ok] = {
          precio: best.precio_usd,
          nombre: best.nombre_proveedor,
          norm: best.nombre_norm,
          idx: best.idx,
          score: bestScore,
          partial: true
        };
        usados[ok][best.idx] = true;
        hasPartialMatch = true;
      } else {
        row[ok] = null;
      }
    });

    // Incluir la fila si tiene matches o si es proveedor único
    if(hasFullMatch || hasPartialMatch || keys.length === 1) rows.push(row);
  });

  // PASO 2: items en otros proveedores que NO matchearon con el base
  // —> intentar matchearlos entre sí (todos vs todos restantes)
  keys.slice(1).forEach(function(k, ki){
    (bcProveedores[k]||[]).forEach(function(item, idx){
      if(usados[k][idx]) return; // ya está en alguna fila
      // Crear fila nueva con este item como pivot
      var row = {nombre: item.nombre_norm||item.nombre_proveedor, baseIdx: idx, baseKey: k};
      row[k] = {
        precio: item.precio_usd,
        nombre: item.nombre_proveedor,
        norm: item.nombre_norm,
        idx: idx,
        score: 1.0
      };
      usados[k][idx] = true;
      // Llenar baseKey con null y los otros proveedores
      row[baseKey] = null;
      // 🆕 2026-08 FIX: estos renglones "pivote" también respetan los MATCHES MANUALES
      // (lupita 🔍 y ✕ "no lo tiene"). Antes solo el PASO 1 los leía: equiparar a mano
      // sobre un renglón del PASO 2 se guardaba (el buscador lo marcaba verde) pero el
      // comparador nunca lo mostraba. También se permite equiparar al proveedor base.
      var pivotNorm = bcNorm(item.nombre_norm||item.nombre_proveedor);
      keys.forEach(function(ok){
        if(ok === k){return;}
        if(!row[ok]){
          var manualKey = manualMatches[pivotNorm + '@@' + ok];
          if(manualKey === -1){ row[ok] = null; return; } // rechazo manual: NO lo tiene
          if(manualKey !== undefined){
            var otherItem = null, _oIdx = -1;
            if(typeof manualKey === 'string'){
              (bcProveedores[ok]||[]).some(function(it2,ii){
                if((it2.nombre_norm||bcNorm(it2.nombre_proveedor||''))===manualKey){ otherItem=it2; _oIdx=ii; return true; }
                return false;
              });
            } else {
              otherItem = (bcProveedores[ok]||[])[manualKey]; _oIdx = manualKey;
            }
            if(otherItem){
              row[ok] = {
                precio: otherItem.precio_usd,
                nombre: otherItem.nombre_proveedor,
                norm: otherItem.nombre_norm,
                idx: _oIdx,
                score: 1.0,
                manual: true
              };
              if(usados[ok][_oIdx]) manualTaken[ok+'#'+_oIdx] = true; // ya vivía en otro renglón (solo) → se limpia abajo
              usados[ok][_oIdx] = true;
              return;
            }
          }
          // Buscar match en el otro proveedor
          // 🛠️ 2026-08 AUDITORÍA: con word-index (antes scan completo de cada lista por cada
          // ítem sobrante → millones de bcSim y freeze de segundos al primer chequeo)
          var best = null, bestScore = 0;
          var _list2 = bcProveedores[ok]||[];
          var _nomP = item.nombre_norm||item.nombre_proveedor;
          var _try2 = function(oi){
            if(usados[ok][oi]) return;
            var other=_list2[oi]; if(!other) return;
            var s = bcSim(_nomP, other.nombre_norm||other.nombre_proveedor);
            if(s > bestScore){ bestScore = s; best = Object.assign({}, other, {idx: oi}); }
          };
          var _bws2=_bcSigWords(_nomP), _cand2={}, _has2=false, _wmap2=_wIdx[ok]||{};
          for(var _w2=0;_w2<_bws2.length;_w2++){ var _a2=_wmap2[_bws2[_w2]]; if(_a2){ _has2=true; for(var _z2=0;_z2<_a2.length;_z2++)_cand2[_a2[_z2]]=1; } }
          if(_has2){ for(var _c2 in _cand2){ _try2(parseInt(_c2)); } }
          else { for(var _o2=0;_o2<_list2.length;_o2++){ _try2(_o2); } }
          if(best && bestScore >= simMin){
            row[ok] = {
              precio: best.precio_usd,
              nombre: best.nombre_proveedor,
              norm: best.nombre_norm,
              idx: best.idx,
              score: bestScore
            };
            usados[ok][best.idx] = true;
          } else if(best && bestScore >= simParcial){
            row[ok] = {
              precio: best.precio_usd,
              nombre: best.nombre_proveedor,
              norm: best.nombre_norm,
              idx: best.idx,
              score: bestScore,
              partial: true
            };
            usados[ok][best.idx] = true;
          } else {
            row[ok] = null;
          }
        }
      });
      rows.push(row);
    });
  });

  // 🆕 2026-08: si un match manual reclamó un ítem que ya tenía su propio renglón "solo",
  // sacar ese renglón huérfano (el producto ahora vive en el renglón equiparado).
  if(Object.keys(manualTaken).length){
    rows = rows.filter(function(r){
      var provsR = keys.filter(function(kk){ return r[kk]; });
      if(provsR.length !== 1) return true;
      var e = r[provsR[0]];
      return !(manualTaken[provsR[0]+'#'+e.idx] && !e.manual);
    });
  }

  // Ordenar: mayor diferencia de precio entre proveedores primero
  rows.sort(function(a,b){
    var pa = keys.map(function(k){return a[k]?a[k].precio:null;}).filter(Boolean);
    var pb = keys.map(function(k){return b[k]?b[k].precio:null;}).filter(Boolean);
    var da = pa.length>1 ? Math.max.apply(null,pa)-Math.min.apply(null,pa) : 0;
    var db = pb.length>1 ? Math.max.apply(null,pb)-Math.min.apply(null,pb) : 0;
    return db-da;
  });

  // 🆕 2026-08: ORDEN ESTABLE — machear/desmachear cambia la diferencia de precio y antes
  // eso hacía SALTAR la fila de lugar. La primera vez el orden queda fijado por diferencia;
  // después cada fila HEREDA la posición de los ítems que contiene (si una fila se parte o
  // se junta por un macheo, la nueva ocupa el lugar de la vieja). Filas realmente nuevas
  // van al final. La memoria se resetea cuando cambian las listas cargadas.
  var _osig = keys.map(function(k){ return k+':'+(bcProveedores[k]||[]).length+':'+((window._bcListaVer||{})[k]||0); }).join('|');
  var _omem = window._bcRowOrderMem;
  if(!_omem || _omem.sig !== _osig){ _omem = window._bcRowOrderMem = {sig:_osig, itemMap:{}, next:0}; }
  rows.forEach(function(r){
    var best = Infinity;
    keys.forEach(function(k){ var e=r[k]; if(e){ var s=_omem.itemMap[k+'#'+e.idx]; if(s!==undefined && s<best) best=s; } });
    if(best === Infinity) best = _omem.next++;
    r._ord = best;
    keys.forEach(function(k){ var e=r[k]; if(e){ var kk=k+'#'+e.idx; if(_omem.itemMap[kk]===undefined) _omem.itemMap[kk]=best; } });
  });
  rows.sort(function(a,b){ return (a._ord-b._ord) || String(a.baseKey+'#'+a.baseIdx).localeCompare(String(b.baseKey+'#'+b.baseIdx)); });

  bcMatchCache = rows;
  return rows;
}




// Resuelve el ítem original del proveedor para una línea del pedido, tomando la key correcta:
//  - key 'l'+idx (vista Lista) → índice directo en bcProveedores[k]
//  - key 'c'+ri (vista Comparar) → se identifica POR NOMBRE (ri no es índice del array)
// Antes se hacía parseInt(key.replace('l','')) que daba NaN en las 'c…' → macheo/flag "nuevo" mal.
// 2026-12-23: mismo nombre sin importar espacios ni signos ("Bade'e" = "Badee": la Comparativa guardaba el nombre sin apóstrofe)
function _bcNomIgual(a, b){ return bcNorm(a).replace(/\s+/g,'')===bcNorm(b).replace(/\s+/g,''); }
function _bcProvItDe(k, it){
  var arr=bcProveedores[k]||[];
  var key=String((it&&it.key)||'');
  var nom=(it&&it.nombre)||'';
  if(key.charAt(0)==='l'){
    var idx=parseInt(key.slice(1));
    if(!isNaN(idx) && arr[idx]){
      // 🛠️ 2026-08 AUDITORÍA: validar que el índice siga apuntando al MISMO producto
      // (si la lista se re-subió y quedó desalineada, resolver por nombre más abajo)
      var cand=arr[idx];
      if(!nom || _bcNomIgual(cand.nombre_proveedor||cand.nombre_norm||'', nom)) return cand;
    }
  }
  var found=arr.find(function(p){return p.nombre_proveedor===nom||p.nombre_norm===nom;}) || (nom ? arr.find(function(p){ return _bcNomIgual(p.nombre_proveedor||p.nombre_norm||'', nom); }) : null);
  if(found) return found;
  var nomN=bcNorm(nom);
  if(nomN){ found=arr.find(function(p){return bcNorm(p.nombre_proveedor||p.nombre_norm||'')===nomN;}); if(found) return found; }
  return {nombre_norm:nom,nombre_proveedor:nom};
}
// 🆕 2026-08: la Comparativa guarda con la MISMA clave que la vista Lista ('l'+índice
// de la lista del proveedor). Antes usaba 'c'+renglón: el mismo producto físico podía
// quedar DOS veces en el pedido (una por cada vista) y el aviso de "más barato"
// terminaba comparando a un proveedor contra sí mismo (STAR vs STAR).
function bcToggleComp(k, ri, val, nombre, precio, idx){
  var qty=Math.max(0,parseInt(val)||0);
  if(!bcPedidos[k]) bcPedidos[k]={items:{}};
  var listIdx=(typeof idx==='number' && idx>=0 && (bcProveedores[k]||[])[idx]) ? idx
    : (bcProveedores[k]||[]).findIndex(function(p){return p.nombre_proveedor===nombre||p.nombre_norm===nombre;});
  var key=(listIdx>=0)?('l'+listIdx):('c'+ri);
  // migra la clave vieja 'c…' SOLO si es el mismo producto (los números de renglón cambian
  // al recalcular la comparativa: ese lugar podría estar ocupado por otro producto viejo)
  var _legacy=bcPedidos[k].items['c'+ri];
  var _legacyMismo=!!(_legacy && bcNorm(_legacy.nombre||'')===bcNorm(nombre||''));
  var wasThere=!!(bcPedidos[k].items[key] || _legacyMismo);
  if(_legacyMismo && key!=='c'+ri) delete bcPedidos[k].items['c'+ri];
  if(qty===0){
    delete bcPedidos[k].items[key];
    // 🛠️ 2026-08 AUDITORÍA: limpiar también claves 'c…' legacy del MISMO producto por nombre
    // (antes podía quedar una línea vieja huérfana sumando al pedido)
    var _nrm0=bcNorm(nombre||'');
    if(_nrm0){ Object.keys(bcPedidos[k].items).forEach(function(kk){ if(kk.charAt(0)==='c'){ var o=bcPedidos[k].items[kk]; if(o && bcNorm(o.nombre||'')===_nrm0) delete bcPedidos[k].items[kk]; } }); }
  } else {
    var provItC=(listIdx>=0?(bcProveedores[k]||[])[listIdx]:null)||{};
    // 2026-12-23: con renglón de la lista, el nombre es el de la lista (el que llega del botón viene sin apóstrofes)
    if(listIdx>=0 && provItC.nombre_proveedor) nombre=bcTitleCase(provItC.nombre_proveedor);
    bcPedidos[k].items[key]={nombre:nombre,precio:(+precio||0),qty:qty,key:key,codigo:provItC.codigo||''};
  }
  bcRenderFloating();
  bcRenderPedidos();
  draftSave();
  if(qty>0 && !wasThere && listIdx>=0){ _bcChequearDup(k, key, listIdx, precio, nombre); }
}

// ── LISTA COMPLETA ───────────────────────────────────────────────


function bcToggleLista(k, idx, val, nombre, precio){
  var qty=Math.max(0,parseInt(val)||0);
  if(!bcPedidos[k]) bcPedidos[k]={items:{}};
  var wasThere=!!(bcPedidos[k].items && bcPedidos[k].items['l'+idx]);
  if(qty===0){
    delete bcPedidos[k].items['l'+idx];
  } else {
    var provIt=(bcProveedores[k]||[])[idx]||{};
    // 2026-12-23: el nombre de la línea es siempre el del renglón de la lista (así la línea siempre encuentra su renglón)
    if(provIt.nombre_proveedor) nombre=bcTitleCase(provIt.nombre_proveedor);
    bcPedidos[k].items['l'+idx]={nombre:nombre,precio:(+precio||0),qty:qty,key:'l'+idx,codigo:provIt.codigo||''};
    // 🆕 2026-08: si un borrador viejo tenía este MISMO producto con clave de Comparativa
    // ('c…'), sacarlo — es la misma línea física, no debe contarse dos veces en el pedido.
    var _nrm=bcNorm(provIt.nombre_proveedor||provIt.nombre_norm||nombre||'');
    Object.keys(bcPedidos[k].items).forEach(function(kk){
      if(kk.charAt(0)==='c'){ var o=bcPedidos[k].items[kk]; if(o && bcNorm(o.nombre||'')===_nrm) delete bcPedidos[k].items[kk]; }
    });
  }
  draftSave();
  if(window._bcBulk){ window._bcBulkSucio=true; return; }   // 2026-12-23: carga en tanda → se redibuja una sola vez al final
  bcRenderFloating();
  bcRenderPedidos();
  // 🆕 2026-07/08 (bug 1): avisar si el MISMO producto del catálogo está en otro proveedor,
  // ya sea agregado en su pedido o disponible MÁS BARATO en su lista de precios.
  if(qty>0 && !wasThere){ _bcChequearDup(k, 'l'+idx, idx, precio, nombre); }
}

// ── Aviso de producto repetido entre proveedores (2026-07) ──────────────
// 🆕 2026-08 REHECHO: el aviso usa el RENGLÓN de la Comparativa (bcGetMatches), que es
// exactamente lo que el usuario ve: un renglón = el mismo producto macheado entre
// proveedores, con UNA entrada por proveedor. Nada de agrupar por id de catálogo
// (agrupaba perfumes distintos que caían sobre el mismo id por macheo difuso, y hasta
// llegó a comparar un proveedor contra sí mismo).
// Busca el renglón de la Comparativa donde este proveedor tiene ESTA línea de su lista.
function _bcRenglonDe(prov, idx){
  var rows;
  try{ rows=bcGetMatches()||[]; }catch(e){ return null; }
  for(var i=0;i<rows.length;i++){
    var e=rows[i][prov];
    if(e && e.idx===idx) return rows[i];
  }
  return null;
}
// Alternativas del renglón en OTROS proveedores (precio actual de SU lista). Si ya está
// agregado en el pedido de ese proveedor marca qty; si no, queda como "en su lista".
function _bcAlternativasDe(row, provExcl){
  var out=[];
  Object.keys(bcProveedores||{}).forEach(function(ok){
    if(ok===provExcl) return;
    var e=row[ok]; if(!e || e.precio==null) return;
    var alt={prov:ok, idx:e.idx, precio:e.precio, nombre:e.nombre||e.norm||'', _list:true};
    var items=(bcPedidos[ok]||{}).items||{};
    Object.keys(items).forEach(function(kk){
      var it=items[kk]; if(!it || !it.qty) return;
      var esLinea=(kk==='l'+e.idx);
      var esComp=(kk.charAt(0)==='c') && bcNorm(it.nombre||'')===bcNorm(e.nombre||e.norm||'');
      if(esLinea || esComp){ alt._list=false; alt.key=kk; alt.qty=it.qty; }
    });
    out.push(alt);
  });
  return out;
}
// Chequeo al agregar: mira el renglón de ese producto en la Comparativa y, si algún OTRO
// proveedor lo tiene más barato (en su lista o ya en su pedido), muestra el cartel.
function _bcChequearDup(prov, key, idx, precio, nombre){
  if(window._bcSuppressDup) return; // en acciones masivas (Agregar todo) no molestamos con el modal por cada uno
  // Diferido: primero se actualiza la pantalla; si los renglones todavía no están
  // calculados (bcGetMatches frío), el cálculo corre acá y no congela el tipeo.
  setTimeout(function(){
    try{
      var it=((bcPedidos[prov]||{}).items||{})[key];
      if(!it || !it.qty) return;                        // ya lo sacó mientras tanto
      if(Object.keys(bcProveedores||{}).length<2) return; // con 1 proveedor no hay comparación
      var row=_bcRenglonDe(prov, idx);
      if(!row) return;
      var dups=_bcAlternativasDe(row, prov).filter(function(d){ return (parseFloat(d.precio)||0)>0; });   // 2026-12-23: sin precio no es "más barato"
      if(!dups.length) return;
      // Si el que estás eligiendo ya es el MÁS BARATO (o empata), no molestamos con el cartel.
      var minDup=Infinity; dups.forEach(function(d){ var p=parseFloat(d.precio); if(!isNaN(p)&&p<minDup)minDup=p; });
      var pAdd=parseFloat(precio);
      if(!isNaN(pAdd) && (minDup===Infinity || pAdd<=minDup+0.001)) return; // sos el más barato → sin cartel
      _bcDupModal(prov, key, idx, precio, nombre, dups);
    }catch(e){ console.warn('[bc dup]',e); }
  }, 30);
}
function _bcDupModal(prov, key, idx, precio, nombre, dups){
  var ex=document.getElementById('_moBcDup'); if(ex)ex.remove();
  var todos=[{prov:prov,key:key,idx:idx,precio:precio,nombre:nombre,_new:true}].concat(dups);
  var _conP=todos.filter(function(t){ return (+t.precio||0)>0; });
  var min=_conP.length?Math.min.apply(null, _conP.map(function(t){return +t.precio;})):0;
  var listaH=todos.map(function(t){
    var barato=((t.precio||0)<=min);
    var estado = t._new ? " <span style='color:var(--acc);font-size:.62rem'>(recién agregado)</span>"
               : t._list ? " <span style='color:var(--tx3);font-size:.62rem'>(en su lista, sin agregar)</span>"
               : " · "+(t.qty||1)+"u en pedido";
    return "<div style='display:flex;justify-content:space-between;gap:.5rem;padding:.3rem .1rem;border-bottom:1px solid var(--bd);font-size:.75rem'>"+
      "<span style='color:var(--tx)'>"+_admEsc(t.prov)+estado+"</span>"+
      "<span style='white-space:nowrap;color:"+(barato?'var(--green)':'var(--tx3)')+";font-weight:"+(barato?'700':'400')+"'>u$d "+(t.precio||0).toFixed(2)+(barato?" ✓":"")+"</span></div>";
  }).join('');
  var mo=document.createElement('div'); mo.id='_moBcDup'; mo.className='mo open'; mo.style.zIndex='10002';
  var h="<div class='md' style='max-width:460px'>";
  h+="<div class='mh'><div class='mtt'>⚠️ Producto repetido</div><button class='btn btn-g' onclick=\"var _m=document.getElementById('_moBcDup');if(_m)_m.remove()\" style='padding:.2rem .5rem'>X</button></div>";
  h+="<div class='mb'>";
  h+="<div style='font-size:.82rem;color:var(--tx)'><b>"+_admEsc(nombre)+"</b> aparece en otros proveedores (elegí el más barato):</div>";
  h+="<div style='background:var(--sur2);border:1px solid var(--bd);border-radius:8px;padding:.3rem .6rem'>"+listaH+"</div>";
  h+="</div>";
  h+="<div class='mf' style='flex-direction:column;align-items:stretch;gap:.4rem'>";
  h+="<button class='btn btn-green' onclick='_bcDupResolver(\"barato\")'>✅ Dejar solo el más barato (u$d "+min.toFixed(2)+")</button>";
  h+="<button class='btn btn-g' onclick='_bcDupResolver(\"ambos\")'>Agregar igual (dejar los dos)</button>";
  h+="<button class='btn btn-red' onclick='_bcDupResolver(\"quitar\")'>No agregar este</button>";
  h+="</div></div>";
  mo.innerHTML=h;
  document.body.appendChild(mo);
  window._bcDupCtx={prov:prov,key:key,idx:idx,precio:precio,nombre:nombre,dups:dups,todos:todos,min:min};
}
function _bcDupResolver(accion){
  var c=window._bcDupCtx; var _m=document.getElementById('_moBcDup'); if(_m)_m.remove();
  if(!c){ return; }
  if(accion==='quitar'){
    if(bcPedidos[c.prov]&&bcPedidos[c.prov].items) delete bcPedidos[c.prov].items[c.key];
    toast('No se agregó','twarn');
  } else if(accion==='barato'){
    // 🆕 2026-08: si el más barato estaba solo en una LISTA (sin agregar), agregarlo al pedido.
    var elMin=null;
    c.todos.forEach(function(t){ if(!elMin && (+t.precio||0)>0 && (+t.precio||0)<=c.min+1e-9) elMin=t; });
    // 2026-12-23: la cantidad que queda en el más barato es la MAYOR de las que estaban pedidas (antes, si el más barato ya
    // estaba con 2 y se habían agregado 6 en otro proveedor, quedaban 2 y se perdían las 6)
    var _qmax=0;
    c.todos.forEach(function(t){ if(t._list) return; var ln=bcPedidos[t.prov]&&bcPedidos[t.prov].items&&bcPedidos[t.prov].items[t.key]; if(ln&&ln.qty>_qmax) _qmax=ln.qty; });
    if(!_qmax) _qmax=1;
    if(elMin){
      if(!bcPedidos[elMin.prov]) bcPedidos[elMin.prov]={items:{}};
      var _kMin=elMin._list?('l'+elMin.idx):elMin.key;
      var provItMin=(bcProveedores[elMin.prov]||[])[elMin.idx]||{};
      var _lnMin=bcPedidos[elMin.prov].items[_kMin];
      if(_lnMin) _lnMin.qty=_qmax;
      else bcPedidos[elMin.prov].items[_kMin]={nombre:(provItMin.nombre_proveedor?bcTitleCase(provItMin.nombre_proveedor):elMin.nombre),precio:elMin.precio,qty:_qmax,key:_kMin,codigo:provItMin.codigo||''};
    }
    // quitar del pedido los otros (los _list no están en el pedido)
    c.todos.forEach(function(t){
      if(t._list || t===elMin) return;
      if(bcPedidos[t.prov]&&bcPedidos[t.prov].items) delete bcPedidos[t.prov].items[t.key];
    });
    toast('Dejamos solo el más barato ✓','tok');
  } else {
    toast('Quedaron los dos','tok');
  }
  draftSave();
  bcRenderFloating();
  bcRenderPedidos();
  if(typeof bcRenderAllViews==='function') bcRenderAllViews(true);
}

// ── PEDIDOS ──────────────────────────────────────────────────────
// 2026-12-23 (mejora): líneas del pedido que otro proveedor cargado tiene al menos 3 % más barato (mismo producto del catálogo)
function _bcOptimizarCalc(){
  var idx=_bcGetProvIdxCached()||{}, out=[];
  Object.keys(bcPedidos||{}).forEach(function(k){
    var its=(bcPedidos[k]&&bcPedidos[k].items)||{};
    Object.keys(its).forEach(function(key){
      var ln=its[key]; if(!ln||!(ln.qty>0)||!(+ln.precio>0)) return;
      var m=_bcProdDeLinea(k, ln); if(!m||m.id==null) return;
      var ops=(idx[m.id]||[]).filter(function(o){ return o.prov!==k && o.precio>0; }).sort(function(a,b){ return a.precio-b.precio; });
      var b=ops[0]; if(!b || b.precio > ln.precio*0.97) return;
      out.push({prov:k, key:key, ln:ln, prod:m, best:b, ahorro:(ln.precio-b.precio)*ln.qty});
    });
  });
  return out.sort(function(a,b){ return b.ahorro-a.ahorro; });
}
function bcOptimizarAbrir(){
  var op=_bcOptimizarCalc(); window._bcOptLista=op;
  if(!op.length){ toast('No hay nada más barato en otras listas','tok'); return; }
  var ex=document.getElementById('_moBcOpt'); if(ex) ex.remove();
  var filas=op.map(function(x,i){
    return '<label style="display:grid;grid-template-columns:auto 1fr auto;gap:.5rem;align-items:center;padding:.4rem .2rem;border-bottom:1px solid var(--bd);font-size:.74rem;cursor:pointer">'+
      '<input type="checkbox" data-opt="'+i+'" checked>'+
      '<span><b>'+_admEsc((x.prod.empresa||'')+' '+(typeof _prodMl==='function'?_prodMl(x.prod):(x.prod.nombre||'')))+'</b> '+(typeof _genCatTag==='function'?_genCatTag(x.prod):'')+
        '<br><span style="color:var(--tx3);font-size:.66rem">'+_admEsc(x.prov)+' u$d '+(+x.ln.precio).toFixed(2)+' → <b style="color:var(--green)">'+_admEsc(x.best.prov)+' u$d '+x.best.precio.toFixed(2)+'</b> · '+x.ln.qty+' u · '+_admEsc(x.best.nombreProv||'')+'</span></span>'+
      '<span style="color:var(--green);font-weight:700;white-space:nowrap">−u$d '+x.ahorro.toFixed(2)+'</span></label>';
  }).join('');
  var mo=document.createElement('div'); mo.id='_moBcOpt'; mo.className='mo open'; mo.style.zIndex='10001';
  mo.innerHTML="<div class='md' style='max-width:640px;width:96%'><div class='mh'><div class='mtt'>💡 Optimizar el pedido</div><button class='btn btn-g' onclick=\"var _m=document.getElementById('_moBcOpt');if(_m)_m.remove()\">✕</button></div>"+
    "<div class='mb'><div style='font-size:.72rem;color:var(--tx3);margin-bottom:.4rem'>Mismo producto de tu catálogo, más barato en otra lista cargada. Revisá que sea el mismo frasco (ml y concentración) antes de mover. Se mueve la cantidad y se saca del proveedor caro.</div>"+
    "<div style='max-height:55vh;overflow:auto'>"+filas+"</div>"+
    "<div style='display:flex;justify-content:flex-end;gap:.4rem;margin-top:.6rem'><button class='btn btn-g' onclick=\"var _m=document.getElementById('_moBcOpt');if(_m)_m.remove()\">Cancelar</button><button class='btn btn-green' onclick='bcOptimizarAplicar()'>Mover los marcados</button></div></div></div>";
  document.body.appendChild(mo);
}
function bcOptimizarAplicar(){
  var op=window._bcOptLista||[], marc=[];
  document.querySelectorAll('#_moBcOpt input[data-opt]').forEach(function(c){ if(c.checked) marc.push(op[+c.dataset.opt]); });
  var _m=document.getElementById('_moBcOpt'); if(_m) _m.remove();
  if(!marc.length) return;
  var mov=0, ah=0;
  var r=_bcCargarTanda(function(cargar){
    marc.forEach(function(x){
      var ln=bcPedidos[x.prov]&&bcPedidos[x.prov].items&&bcPedidos[x.prov].items[x.key]; if(!ln) return;
      var dest=_bcItDeOp(x.best); if(!dest) return;
      var lnD=bcPedidos[x.best.prov]&&bcPedidos[x.best.prov].items&&bcPedidos[x.best.prov].items['l'+dest.idx];
      var q=(lnD?lnD.qty:0)+ln.qty;
      if(cargar(x.best, q, x.best.precio)==='ok'){ delete bcPedidos[x.prov].items[x.key]; mov++; ah+=x.ahorro; }
    });
  });
  draftSave(); try{ bcRenderPedidos(); }catch(e){} try{ bcRenderFloating(); }catch(e){}
  toast('✅ '+mov+' producto'+(mov===1?'':'s')+' movido'+(mov===1?'':'s')+' al más barato · ahorro u$d '+ah.toFixed(2)+(r.nf?' · '+r.nf+' no se pudieron (la lista cambió)':''),'tok',6000);
}
function bcRenderPedidos(){
  var wrap=document.getElementById('bcPedidosWrap');
  if(!wrap) return;
  var keys=Object.keys(bcPedidos);
  var html='';

  // ═══ PANEL DE STATS GLOBALES (FEAT 2026-05-13) ═══
  var statsGlobal = {totalUSD:0, totalUnidades:0, totalItems:0, totalProveedores:0, ahorro:0, sinMatch:0};
  var provDistrib = []; // {prov, total, qty}

  keys.forEach(function(k){
    var sel = Object.values((bcPedidos[k]||{}).items||{}).filter(function(it){return it.qty>0;});
    if(!sel.length) return;
    var totalProv = sel.reduce(function(s,it){return s+(+it.precio||0)*it.qty;},0);
    var unitsProv = sel.reduce(function(s,it){return s+it.qty;},0);
    statsGlobal.totalUSD += totalProv;
    statsGlobal.totalUnidades += unitsProv;
    statsGlobal.totalItems += sel.length;
    statsGlobal.totalProveedores++;
    provDistrib.push({prov:k, total:totalProv, qty:unitsProv, items:sel.length});

    // Calcular ahorro vs costo histórico (usa la MISMA key que el render → comparte caché)
    sel.forEach(function(it){
      var provIt=_bcProvItDe(k,it);
      var mk=_bcMK(provIt)||bcNorm(it.nombre||'');
      var esNuevo=(typeof bcManualMatches!=='undefined'&&bcManualMatches[mk]===-1);
      var match = esNuevo?null:_bcProdDeLinea(k,it);
      if(match && match.costo_ind > 0){
        var diff = match.costo_ind - it.precio; // positivo = ahorramos
        statsGlobal.ahorro += diff * it.qty;
      } else if(!match && !esNuevo){
        statsGlobal.sinMatch++;
      }
    });
  });

  if(statsGlobal.totalProveedores > 0){
    var ahorroPct = statsGlobal.totalUSD > 0 ? (statsGlobal.ahorro / (statsGlobal.totalUSD + statsGlobal.ahorro) * 100).toFixed(1) : 0;
    var ahorroCol = statsGlobal.ahorro > 0 ? '#22c55e' : statsGlobal.ahorro < 0 ? '#ef4444' : 'var(--tx3)';

    html += '<div style="background:linear-gradient(135deg,var(--sur2) 0%,var(--sur3) 100%);border:1px solid var(--acc);border-radius:10px;padding:.8rem;margin-bottom:.7rem">';

    // Header
    html += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.6rem;flex-wrap:wrap;gap:.4rem">';
    html += '<div style="font-size:.85rem;font-weight:700;color:var(--acc)">📊 Resumen del borrador</div>';
    html += '<div style="display:flex;gap:.3rem">';
    html += '<button onclick="bcCopiarResumenWA()" title="Copiar resumen para WhatsApp" style="background:rgba(34,197,94,.15);border:1px solid #22c55e;color:#22c55e;border-radius:5px;padding:.25rem .55rem;cursor:pointer;font-size:.7rem;font-weight:600">📋 Resumen WA</button>';
    html += '<button onclick="bcExportarBorradorCSV()" title="Descargar el borrador como Excel/CSV" style="background:rgba(16,185,129,.15);border:1px solid #10b981;color:#10b981;border-radius:5px;padding:.25rem .55rem;cursor:pointer;font-size:.7rem;font-weight:600">📊 Excel/CSV</button>';
    html += '<button onclick="bcAnalizarBorrador()" title="Análisis detallado" style="background:rgba(168,85,247,.15);border:1px solid #a855f7;color:#a855f7;border-radius:5px;padding:.25rem .55rem;cursor:pointer;font-size:.7rem;font-weight:600">🔍 Analizar</button>';
    html += '</div>';
    html += '</div>';

    // Grid de stats
    html += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:.5rem;margin-bottom:.6rem">';

    html += '<div style="background:rgba(0,0,0,.2);border-radius:6px;padding:.5rem">';
    html += '<div style="font-size:.6rem;color:var(--tx3);text-transform:uppercase;letter-spacing:.04em">Total USD</div>';
    html += '<div style="font-size:1.1rem;font-weight:700;color:var(--acc);margin-top:.1rem">u$d '+statsGlobal.totalUSD.toFixed(2)+'</div>';
    html += '</div>';

    html += '<div style="background:rgba(0,0,0,.2);border-radius:6px;padding:.5rem">';
    html += '<div style="font-size:.6rem;color:var(--tx3);text-transform:uppercase;letter-spacing:.04em">Productos</div>';
    html += '<div style="font-size:1.1rem;font-weight:700;color:var(--tx);margin-top:.1rem">'+statsGlobal.totalItems+'</div>';
    html += '<div style="font-size:.62rem;color:var(--tx3)">'+statsGlobal.totalUnidades+' unidades</div>';
    html += '</div>';

    html += '<div style="background:rgba(0,0,0,.2);border-radius:6px;padding:.5rem">';
    html += '<div style="font-size:.6rem;color:var(--tx3);text-transform:uppercase;letter-spacing:.04em">Proveedores</div>';
    html += '<div style="font-size:1.1rem;font-weight:700;color:var(--tx);margin-top:.1rem">'+statsGlobal.totalProveedores+'</div>';
    html += '</div>';

    html += '<div style="background:rgba(0,0,0,.2);border-radius:6px;padding:.5rem">';
    html += '<div style="font-size:.6rem;color:var(--tx3);text-transform:uppercase;letter-spacing:.04em" title="Diferencia entre lo que pagarías hoy y lo que pagaste históricamente">Ahorro vs histórico</div>';
    html += '<div style="font-size:1.1rem;font-weight:700;color:'+ahorroCol+';margin-top:.1rem">'+(statsGlobal.ahorro>=0?'+':'')+'u$d '+statsGlobal.ahorro.toFixed(2)+'</div>';
    if(ahorroPct != 0) html += '<div style="font-size:.62rem;color:'+ahorroCol+'">'+(statsGlobal.ahorro>0?'+':'')+ahorroPct+'%</div>';
    html += '</div>';

    if(statsGlobal.sinMatch > 0){
      html += '<div style="background:rgba(168,85,247,.1);border:1px solid rgba(168,85,247,.3);border-radius:6px;padding:.5rem">';
      html += '<div style="font-size:.6rem;color:var(--tx3);text-transform:uppercase;letter-spacing:.04em">Sin equiparar</div>';
      html += '<div style="font-size:1.1rem;font-weight:700;color:#a855f7;margin-top:.1rem">'+statsGlobal.sinMatch+'</div>';
      html += '</div>';
    }
    html += '</div>';
    // 2026-12-23 (mejora): "Optimizar pedido" — productos del pedido que otro proveedor cargado tiene más barato
    try{
      var _op=_bcOptimizarCalc();
      if(_op.length){
        var _ah=_op.reduce(function(a,x){ return a+x.ahorro; },0);
        html += '<div style="margin-top:.45rem;display:flex;align-items:center;gap:.5rem;flex-wrap:wrap;background:rgba(34,197,94,.08);border:1px solid rgba(34,197,94,.35);border-radius:8px;padding:.45rem .6rem">'+
          '<span style="font-size:.74rem;color:var(--tx)">💡 Podés ahorrar <b style="color:var(--green)">u$d '+_ah.toFixed(2)+'</b> pasando <b>'+_op.length+'</b> producto'+(_op.length===1?'':'s')+' al proveedor más barato</span>'+
          '<button class="btn btn-g" onclick="bcOptimizarAbrir()" style="font-size:.7rem;margin-left:auto">Ver y mover</button></div>';
      }
    }catch(e){ console.warn('[bc] optimizar:',e); }

    // Distribución por proveedor (barras visuales)
    if(provDistrib.length > 1){
      provDistrib.sort(function(a,b){return b.total-a.total;});
      html += '<div style="margin-top:.4rem">';
      html += '<div style="font-size:.6rem;color:var(--tx3);text-transform:uppercase;letter-spacing:.04em;margin-bottom:.3rem">Distribución por proveedor</div>';
      provDistrib.forEach(function(p){
        var pct = (p.total / statsGlobal.totalUSD * 100);
        html += '<div style="display:flex;align-items:center;gap:.5rem;margin-bottom:.2rem">';
        html += '<span style="font-size:.7rem;font-weight:600;color:var(--tx);min-width:90px">'+_esc(p.prov)+'</span>';
        html += '<div style="flex:1;background:rgba(0,0,0,.25);border-radius:3px;height:10px;overflow:hidden">';
        html += '<div style="height:100%;width:'+pct.toFixed(1)+'%;background:linear-gradient(90deg,var(--acc),#fbbf24);border-radius:3px"></div>';
        html += '</div>';
        html += '<span style="font-size:.65rem;color:var(--tx3);min-width:75px;text-align:right">u$d '+p.total.toFixed(2)+'</span>';
        html += '<span style="font-size:.62rem;color:var(--tx3);min-width:38px;text-align:right">'+pct.toFixed(0)+'%</span>';
        html += '</div>';
      });
      html += '</div>';
    }

    html += '</div>';
  }

  // ═══ Lista de pedidos individuales (lo original) ═══
  keys.forEach(function(k){
    var ped=bcPedidos[k];
    var sel=Object.values(ped.items||{}).filter(function(it){return it.qty>0;});
    if(!sel.length) return;
    var total=sel.reduce(function(s,it){return s+(+it.precio||0)*it.qty;},0);
    var units=sel.reduce(function(s,it){return s+it.qty;},0);
    html+=
      '<div id="bcped-'+k+'" class="tbl-wrap" style="padding:.7rem;margin-bottom:.5rem">'+
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.4rem;margin-bottom:.4rem">'+
          '<div style="font-weight:700;color:var(--acc)">&#128666; Pedido '+k+'</div>'+
          '<div style="display:flex;gap:.3rem;flex-wrap:wrap;align-items:center">'+
            '<span style="font-size:.7rem;color:var(--tx3)">'+sel.length+' prod &bull; '+units+' u &bull; </span>'+
            '<span style="font-weight:700;color:var(--acc)">u$d '+total.toFixed(2)+'</span>'+
            '<button onclick="bcExportPedidoWA(\''+k+'\')" class="btn btn-g" style="font-size:.68rem;padding:.2rem .4rem">&#128172; WA</button>'+
            '<button onclick="bcExportPedidoPDF(\''+k+'\')" class="btn btn-g" style="font-size:.68rem;padding:.2rem .4rem">&#128196; PDF</button>'+
            '<button onclick="bcConfirmarPedido(\''+k+'\')" class="btn btn-green" style="font-size:.68rem;padding:.2rem .5rem;font-weight:600">&#10003; Confirmar</button>'+
            '<button onclick="bcLimpiarPedido(\''+k+'\')" class="btn btn-red" style="font-size:.68rem;padding:.2rem .4rem">&#10006;</button>'+
          '</div>'+
        '</div>'+
        '<div>'+
        sel.map(function(it){
          // Recuperar el item ORIGINAL del proveedor para machear con la MISMA key
          // que usan el comparador y la lista → un solo macheo, coherente en todas las vistas.
          var provIt=_bcProvItDe(k,it);
          var mk=_bcMK(provIt)||bcNorm(it.nombre||'');
          var esNuevo=(typeof bcManualMatches!=='undefined'&&bcManualMatches[mk]===-1);
          var itMatch=esNuevo?null:bcFindInProds(provIt);
          var chip='';
          if(esNuevo){
            chip='<span style="font-size:.6rem;padding:.1rem .4rem;border-radius:6px;background:rgba(168,85,247,.15);color:#c084fc;font-weight:700">&#127381; nuevo en catálogo</span>';
          } else if(itMatch){
            var st=itMatch.stock_actual||0, vj=itMatch.en_viaje||0;
            var stCol=st===0?'#f88':st<=3?'var(--yel)':'var(--green)';
            var nomCat=((itMatch.empresa||'')+' - '+_prodMl(itMatch)).replace(/^\s*-\s*/,'');
            chip='<span style="font-size:.6rem;color:var(--tx3);flex-shrink:0">&#8594;</span>'+
              '<span style="font-size:.62rem;color:var(--tx2);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+_genCatTag(itMatch)+_admEsc(nomCat)+'</span>'+
              '<span style="font-size:.58rem;padding:.05rem .3rem;border-radius:6px;background:rgba(0,0,0,.2);color:'+stCol+';font-weight:700;flex-shrink:0">'+st+'u</span>'+
              (vj>0?'<span style="font-size:.58rem;padding:.05rem .3rem;border-radius:6px;background:rgba(255,160,0,.15);color:var(--acc);font-weight:700;flex-shrink:0">&#9992;'+vj+'</span>':'');
          } else {
            chip='<span style="font-size:.6rem;padding:.1rem .4rem;border-radius:6px;background:rgba(229,72,77,.15);color:#f88;font-weight:700">&#9888;&#65039; sin equiparar</span>';
          }
          return '<div class="bc-ped-row" style="padding:.3rem .35rem;border-bottom:1px solid var(--bd)">'+
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:.4rem">'+
              '<div style="flex:1;min-width:0"><span style="font-size:.72rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block">'+_admEsc(it.nombre)+'</span></div>'+
              '<div style="display:flex;align-items:center;gap:.3rem;flex-shrink:0">'+
                '<input type="number" value="'+it.qty+'" min="1" max="99" onchange="bcSetQtyPedido(\''+k+'\',\''+it.key+'\',this.value)" style="width:42px;text-align:center;background:var(--sur3);border:1px solid var(--bd);border-radius:4px;color:var(--tx);font-size:.7rem;padding:.1rem">'+
                '<div style="display:flex;flex-direction:column;align-items:flex-end;gap:.1rem">'+
                  '<input type="number" value="'+(+it.precio||0).toFixed(2)+'" min="0" step="0.01" onchange="bcSetPrecioPedido(\''+k+'\',\''+it.key+'\',this.value)" style="width:58px;text-align:right;background:var(--sur3);border:1px solid var(--acc);border-radius:4px;color:var(--acc);font-size:.7rem;padding:.1rem;font-weight:600" title="Precio USD - editable">'+
                  '<span style="font-size:.6rem;color:var(--tx3)">= u$d '+((+it.precio||0)*it.qty).toFixed(2)+'</span>'+
                '</div>'+
                '<button onclick="bcRemoveItemPedido(\''+k+'\',\''+it.key+'\')" style="color:var(--red);background:transparent;border:none;cursor:pointer;font-size:.75rem">&#10006;</button>'+
              '</div>'+
            '</div>'+
            '<div style="display:flex;align-items:center;gap:.3rem;margin-top:.2rem;padding-left:.1rem">'+
              chip+
              (esNuevo
                ? '<button onclick="bcPedidoToggleNuevo(\''+k+'\',\''+it.key+'\')" title="Marcado como NUEVO — tocá para deshacer" style="margin-left:auto;font-size:.58rem;padding:.12rem .55rem;background:#a855f7;border:1px solid #c084fc;border-radius:5px;color:#fff;cursor:pointer;flex-shrink:0;font-weight:800;box-shadow:0 0 0 3px rgba(168,85,247,.28)">&#127381; NUEVO &#10003;</button>'
                : '<button onclick="bcPedidoToggleNuevo(\''+k+'\',\''+it.key+'\')" title="Marcar como producto nuevo (se crea al confirmar)" style="margin-left:auto;font-size:.58rem;padding:.12rem .5rem;background:rgba(168,85,247,.12);border:1px solid rgba(168,85,247,.4);border-radius:5px;color:#c084fc;cursor:pointer;flex-shrink:0;font-weight:600">&#127381; nuevo</button>'
                  + '<button onclick="bcPedidoEditarMatch(\''+k+'\',\''+it.key+'\')" style="font-size:.58rem;padding:.12rem .45rem;background:var(--sur3);border:1px solid var(--bd);border-radius:5px;color:var(--tx2);cursor:pointer;flex-shrink:0;font-weight:600">'+(itMatch?'&#9998; cambiar':'&#128269; asignar')+'</button>')+
            '</div>'+
          '</div>';
        }).join('')+
        '</div>'+
      '</div>';
  });
  wrap.innerHTML=html||'';
  var subP=document.getElementById('bcPanelSub-pedido');
  if(subP){
    var _np=0,_nu=0;
    Object.keys(bcPedidos||{}).forEach(function(k){
      var s=Object.values((bcPedidos[k]||{}).items||{}).filter(function(it){return it.qty>0;});
      if(s.length){ _np++; _nu+=s.reduce(function(a,it){return a+it.qty;},0); }
    });
    subP.textContent=_np?(_np+' proveedor'+(_np===1?'':'es')+' · '+_nu+' u'):'Vacío';
  }
}

// ════════════════════════════════════════════════════════════════
// FEAT (2026-05-13): copiar resumen completo del borrador para WhatsApp
// ════════════════════════════════════════════════════════════════
function bcCopiarResumenWA(){
  var keys = Object.keys(bcPedidos);
  if(!keys.length){ toast('Sin pedidos','twarn'); return; }

  var lines = ['*📋 RESUMEN DE COMPRA*', ''];
  var totalGral = 0, unitsGral = 0;

  keys.forEach(function(k){
    var sel = Object.values((bcPedidos[k]||{}).items||{}).filter(function(it){return it.qty>0;});
    if(!sel.length) return;
    var totalProv = sel.reduce(function(s,it){return s+(+it.precio||0)*it.qty;},0);
    var unitsProv = sel.reduce(function(s,it){return s+it.qty;},0);
    totalGral += totalProv;
    unitsGral += unitsProv;
    lines.push('*'+k+'* — '+sel.length+' productos · '+unitsProv+' u · _u$d '+totalProv.toFixed(2)+'_');
  });

  lines.push('');
  lines.push('*TOTAL: u$d '+totalGral.toFixed(2)+'* ('+unitsGral+' unidades)');

  var txt = lines.join('\n');

  // Copiar al portapapeles
  if(navigator.clipboard){
    navigator.clipboard.writeText(txt).then(function(){
      toast('Resumen copiado al portapapeles','tok');
    }).catch(function(){
      _bcMostrarTextoCopiable(txt);
    });
  } else {
    _bcMostrarTextoCopiable(txt);
  }
}

function _bcMostrarTextoCopiable(txt){
  var mo = document.getElementById('moTextoCopia');
  if(!mo){
    mo = document.createElement('div');
    mo.id = 'moTextoCopia';
    mo.className = 'mo';
    mo.innerHTML = "<div class='md' style='max-width:520px;width:96%'>"+
      "<div class='md-h'><span>📋 Texto para copiar</span><button onclick=\"document.getElementById('moTextoCopia').classList.remove('open')\" class='xb'>×</button></div>"+
      "<div class='md-b'><textarea id='bcCopyTextArea' style='width:100%;height:240px;background:var(--sur);border:1px solid var(--bd);color:var(--tx);border-radius:6px;padding:.5rem;font-family:monospace;font-size:.75rem' readonly></textarea>"+
      "<div style='margin-top:.5rem;display:flex;justify-content:flex-end;gap:.4rem'>"+
        "<button onclick=\"document.getElementById('bcCopyTextArea').select();document.execCommand('copy');toast('Copiado','tok')\" class='btn' style='background:var(--acc);color:#000;font-weight:600;font-size:.72rem'>📋 Seleccionar y copiar</button>"+
      "</div></div></div>";
    document.body.appendChild(mo);
  }
  document.getElementById('bcCopyTextArea').value = txt;
  mo.classList.add('open');
  setTimeout(function(){
    var ta = document.getElementById('bcCopyTextArea');
    if(ta){ ta.focus(); ta.select(); }
  }, 100);
}

// ════════════════════════════════════════════════════════════════
// FEAT (2026-05-13): análisis detallado del borrador
// ════════════════════════════════════════════════════════════════
function bcAnalizarBorrador(){
  var keys = Object.keys(bcPedidos);
  if(!keys.length){ toast('Sin pedidos','twarn'); return; }

  // Calcular métricas avanzadas
  var todos = []; // {prov, item, qty, precio, match, score}
  keys.forEach(function(k){
    var sel = Object.values((bcPedidos[k]||{}).items||{}).filter(function(it){return it.qty>0;});
    sel.forEach(function(it){
      var match = _bcProdDeLinea(k, it);   // 2026-12-23: el mismo producto que muestra el pedido y que se confirma
      var score = 0;
      if(match){
        var pFull = (match.empresa||'') + ' ' + (match.nombre||'') + (match.ml? (' '+match.ml+'ml') : '');
        score = bcSim(bcNorm(pFull), bcNorm(it.nombre));
      }
      todos.push({prov:k, item:it, qty:it.qty, precio:it.precio, match:match, score:score});
    });
  });

  // Análisis: items con bajo match
  var dudosos = todos.filter(function(t){return t.match && t.score < 0.95;});
  var sinMatch = todos.filter(function(t){return !t.match;});

  // Análisis: productos que aparecen en varios proveedores (oportunidad de elegir el mejor precio)
  var productosMultiProv = {};
  todos.forEach(function(t){
    if(!t.match) return;
    var pid = t.match.id;
    if(!productosMultiProv[pid]) productosMultiProv[pid] = {nombre: t.match.empresa+' '+_prodMl(t.match), ofertas:[]};
    if((+t.precio||0)>0) productosMultiProv[pid].ofertas.push({prov:t.prov, precio:t.precio, qty:t.qty});
  });
  var alertasMejor = [];
  Object.keys(productosMultiProv).forEach(function(pid){
    var p = productosMultiProv[pid];
    if(p.ofertas.length < 2) return;
    p.ofertas.sort(function(a,b){return a.precio-b.precio;});
    var min = p.ofertas[0];
    var max = p.ofertas[p.ofertas.length-1];
    if(max.precio > min.precio * 1.05){
      // diferencia >5% entre opciones
      alertasMejor.push({nombre:p.nombre, min:min, max:max, diff:max.precio-min.precio, diffPct:((max.precio-min.precio)/max.precio*100)});
    }
  });

  // Análisis: comparar con costo histórico
  var ahorros = [];
  todos.forEach(function(t){
    if(!t.match || !t.match.costo_ind) return;
    var diff = t.match.costo_ind - t.precio;
    var pctDiff = (diff / t.match.costo_ind) * 100;
    if(Math.abs(pctDiff) >= 5){
      ahorros.push({item:t.item, prov:t.prov, qty:t.qty, costo:t.match.costo_ind, precio:t.precio, diff:diff*t.qty, pctDiff:pctDiff});
    }
  });
  ahorros.sort(function(a,b){return Math.abs(b.diff)-Math.abs(a.diff);});

  // Render del modal
  var mo = document.getElementById('moAnalisis');
  if(!mo){
    mo = document.createElement('div');
    mo.id = 'moAnalisis';
    mo.className = 'mo';
    document.body.appendChild(mo);
  }

  var html = "<div class='md' style='max-width:680px;width:96%;max-height:90vh;overflow-y:auto'>";
  html += "<div class='md-h'><span>🔍 Análisis del borrador</span><button onclick=\"document.getElementById('moAnalisis').classList.remove('open')\" class='xb'>×</button></div>";
  html += "<div class='md-b' style='font-size:.78rem'>";

  // Alertas de items dudosos
  if(dudosos.length){
    html += "<div style='background:rgba(251,191,36,.1);border:1px solid #fbbf24;border-radius:6px;padding:.6rem;margin-bottom:.5rem'>";
    html += "<div style='font-weight:700;color:#fbbf24;margin-bottom:.3rem'>⚠️ "+dudosos.length+" items con match dudoso (&lt;95%)</div>";
    html += "<div style='font-size:.72rem;color:var(--tx2)'>Recomendado revisar manualmente con 🔍. Algunos pueden no ser el mismo producto.</div>";
    html += "<ul style='margin-top:.3rem;padding-left:1.2rem'>";
    dudosos.slice(0,5).forEach(function(d){
      html += "<li style='font-size:.7rem;color:var(--tx2);margin:.15rem 0'><b>"+_esc(d.prov)+"</b>: "+_esc(d.item.nombre)+" → <span style='color:#fbbf24'>"+Math.round(d.score*100)+"%</span></li>";
    });
    if(dudosos.length>5) html += "<li style='font-size:.7rem;color:var(--tx3)'>... y "+(dudosos.length-5)+" más</li>";
    html += "</ul></div>";
  }

  // Sin match
  if(sinMatch.length){
    html += "<div style='background:rgba(168,85,247,.1);border:1px solid #a855f7;border-radius:6px;padding:.6rem;margin-bottom:.5rem'>";
    html += "<div style='font-weight:700;color:#a855f7;margin-bottom:.3rem'>🆕 "+sinMatch.length+" items sin match (nuevos al catálogo)</div>";
    html += "<ul style='margin-top:.3rem;padding-left:1.2rem'>";
    sinMatch.slice(0,5).forEach(function(d){
      html += "<li style='font-size:.7rem;color:var(--tx2);margin:.15rem 0'><b>"+_esc(d.prov)+"</b>: "+_esc(d.item.nombre)+" — "+d.qty+" u</li>";
    });
    if(sinMatch.length>5) html += "<li style='font-size:.7rem;color:var(--tx3)'>... y "+(sinMatch.length-5)+" más</li>";
    html += "</ul></div>";
  }

  // Alertas de mejor precio
  if(alertasMejor.length){
    html += "<div style='background:rgba(34,197,94,.1);border:1px solid #22c55e;border-radius:6px;padding:.6rem;margin-bottom:.5rem'>";
    html += "<div style='font-weight:700;color:#22c55e;margin-bottom:.3rem'>💰 "+alertasMejor.length+" oportunidades — mismo producto, varios proveedores</div>";
    html += "<div style='font-size:.7rem;color:var(--tx2);margin-bottom:.3rem'>Estás comprando estos productos en proveedores más caros que las alternativas:</div>";
    alertasMejor.slice(0,5).forEach(function(a){
      html += "<div style='margin:.3rem 0;padding:.3rem;background:rgba(0,0,0,.2);border-radius:4px;font-size:.7rem'>";
      html += "<div style='font-weight:600'>"+_esc(a.nombre)+"</div>";
      html += "<div style='color:var(--tx2);font-size:.65rem;margin-top:.15rem'>";
      html += "✅ <b style='color:#22c55e'>"+a.min.prov+"</b>: u$d "+a.min.precio.toFixed(2)+" · ❌ <b style='color:#ef4444'>"+a.max.prov+"</b>: u$d "+a.max.precio.toFixed(2);
      html += " · <b>diferencia "+a.diffPct.toFixed(0)+"%</b>";
      html += "</div></div>";
    });
    html += "</div>";
  }

  // Ahorros vs histórico
  if(ahorros.length){
    var ahorroBueno = ahorros.filter(function(a){return a.diff>0;});
    var ahorroMalo = ahorros.filter(function(a){return a.diff<0;});

    if(ahorroBueno.length){
      html += "<div style='background:rgba(34,197,94,.1);border:1px solid #22c55e;border-radius:6px;padding:.6rem;margin-bottom:.5rem'>";
      html += "<div style='font-weight:700;color:#22c55e;margin-bottom:.3rem'>📉 Top items con descuento vs costo histórico</div>";
      ahorroBueno.slice(0,5).forEach(function(a){
        html += "<div style='font-size:.7rem;color:var(--tx2);margin:.15rem 0'>";
        html += "<b>"+_esc(a.item.nombre)+"</b> ("+_esc(a.prov)+"): ahorrás <b style='color:#22c55e'>u$d "+a.diff.toFixed(2)+"</b> ("+a.pctDiff.toFixed(0)+"%)";
        html += "</div>";
      });
      html += "</div>";
    }
    if(ahorroMalo.length){
      html += "<div style='background:rgba(239,68,68,.1);border:1px solid #ef4444;border-radius:6px;padding:.6rem;margin-bottom:.5rem'>";
      html += "<div style='font-weight:700;color:#ef4444;margin-bottom:.3rem'>📈 Items más caros que el costo histórico</div>";
      ahorroMalo.slice(0,5).forEach(function(a){
        html += "<div style='font-size:.7rem;color:var(--tx2);margin:.15rem 0'>";
        html += "<b>"+_esc(a.item.nombre)+"</b> ("+_esc(a.prov)+"): pagás <b style='color:#ef4444'>u$d "+Math.abs(a.diff).toFixed(2)+" más</b> ("+Math.abs(a.pctDiff).toFixed(0)+"%)";
        html += "</div>";
      });
      html += "</div>";
    }
  }

  // Si todo es perfecto
  if(!dudosos.length && !sinMatch.length && !alertasMejor.length && !ahorros.length){
    html += "<div style='text-align:center;padding:1rem;color:var(--green)'>✅ Todo en orden — sin alertas detectadas</div>";
  }

  html += "<div style='margin-top:.7rem;padding:.5rem;background:var(--sur2);border-radius:6px;font-size:.7rem;color:var(--tx3);text-align:center'>";
  html += "Total: "+todos.length+" productos · "+todos.reduce(function(s,t){return s+t.qty;},0)+" unidades · u$d "+todos.reduce(function(s,t){return s+t.precio*t.qty;},0).toFixed(2);
  html += "</div>";

  html += "</div></div>";
  mo.innerHTML = html;
  mo.classList.add('open');
}

// 2026-11-07: redibujar el pedido + barra en el MISMO evento del cambio bloqueaba un instante.
// Se difiere al próximo cuadro y se coalescen cambios seguidos: el número se ve al toque y el
// redibujado ocurre sin trabar. Nada sincrónico depende de este render (son handlers onchange).
var _bcPedRafPend=false;
function _bcRenderPedidosPronto(){
  if(_bcPedRafPend) return;
  _bcPedRafPend=true;
  var run=function(){ _bcPedRafPend=false; try{ bcRenderFloating(); }catch(e){} try{ bcRenderPedidos(); }catch(e){} };
  (window.requestAnimationFrame||function(f){setTimeout(f,16);})(run);
}
function bcSetQtyPedido(k, key, val){
  // 🛠️ 2026-08 AUDITORÍA: 0 ahora BORRA la línea (antes Math.max(1,..) dejaba 1 en silencio,
  // inconsistente con Lista/Comparativa) + draftSave (antes el cambio no se persistía).
  var qty=Math.max(0,parseInt(val)||0);
  if(bcPedidos[k]&&bcPedidos[k].items[key]){
    if(qty===0){ delete bcPedidos[k].items[key]; }
    else { bcPedidos[k].items[key].qty=qty; }
  }
  draftSave();
  _bcRenderPedidosPronto();
}

// 2026-11-07: cambiar un precio NO cambia con qué producto coincide una línea. Antes se borraba
// TODO el cache de macheo (bcMatchCache) y los de normalización, obligando a recalcular el
// emparejamiento cruzado de proveedores en el próximo dibujado — eso "tildaba" la UI en cada
// precio. Ahora se actualiza solo ese precio dentro del cache y se conserva el resto.
function _bcMatchSetPrecio(provKey, idx, precio){
  window._bcDatosVer=(window._bcDatosVer||0)+1;   // 2026-12-23: precio cambiado → el índice de "más barato" se rehace
  try{
    if(!bcMatchCache || !Array.isArray(bcMatchCache)) return;
    idx=Number(idx);
    for(var i=0;i<bcMatchCache.length;i++){
      var e=bcMatchCache[i] && bcMatchCache[i][provKey];
      if(e && Number(e.idx)===idx){ e.precio=precio; break; }
    }
  }catch(e){}
}
function bcSetPrecioPedido(k,key,val){
  var precio=parseFloat(val)||0;
  if(!bcPedidos[k]||!bcPedidos[k].items||!bcPedidos[k].items[key])return;
  bcPedidos[k].items[key].precio=precio;
  // 2026-11-05: el precio cambiado en el pedido pasa también al renglón de la lista de arriba (antes la lista conservaba
  // el precio viejo y cualquier "agregar" o cambio de cantidad lo volvía a pisar). Si la lista es la propia del proveedor
  // (precios cargados a mano, p. ej. SUPREME), además queda guardado en la base para la próxima compra.
  try{
    var lista=bcProveedores[k], idx=(String(key).charAt(0)==='l')?parseInt(String(key).slice(1),10):-1, li=(Array.isArray(lista)&&idx>=0)?lista[idx]:null;
    // 2026-12-23: solo si el índice sigue siendo el mismo producto (si no, el precio iba a otro renglón y a la base)
    if(li && !_bcNomIgual(li.nombre_proveedor||li.nombre_norm||'', bcPedidos[k].items[key].nombre||'')) li=null;
    if(li){
      li.precio_usd=precio; _bcMatchSetPrecio(k, idx, precio);
      if(li._propio&&li.producto_id&&typeof _bcPropioSet==='function'){ _bcPropioSet(k, li.producto_id, 'precio_usd', precio, true); }
      if(bcCurrentTab==='lista'&&bcCurrentProv===k){ try{ bcRenderListaCompleta(k); }catch(e){} }
    }
  }catch(e){ console.warn('[bc] precio pedido → lista:',e); }
  _bcRenderPedidosPronto();
  draftSave();
}

// Editar el macheo de una línea del pedido: abre el picker top-3 con la MISMA key
// del proveedor, así la corrección vale también en el comparador y la lista.
function bcPedidoEditarMatch(k, itemKeyPedido){
  var it=(bcPedidos[k]&&bcPedidos[k].items)?bcPedidos[k].items[itemKeyPedido]:null;
  if(!it){ if(typeof toast==='function')toast('No encontré esa línea','twarn'); return; }
  var provIt=_bcProvItDe(k,it);
  var provNombre=provIt.nombre_proveedor||it.nombre||'';
  var actual=bcFindInProds(provIt);
  bcAbrirMatchModal(_bcMK(provIt), actual?actual.id:null, provNombre);   // 2026-12-23: la misma clave que lee la Lista y la confirmación
}

// Helper: clave de macheo coherente para una línea del pedido
function _bcPedidoMK(k, itemKeyPedido){
  var it=(bcPedidos[k]&&bcPedidos[k].items)?bcPedidos[k].items[itemKeyPedido]:null;
  if(!it) return null;
  var provIt=_bcProvItDe(k,it);
  return _bcMK(provIt);
}
// Marcar/desmarcar una línea del pedido como PRODUCTO NUEVO (toggle).
// Repinta el pedido de forma directa para que el cambio se vea SIEMPRE,
// aunque el re-render de otra pestaña llegara a fallar.
function bcPedidoToggleNuevo(k, itemKeyPedido){
  var mk=_bcPedidoMK(k,itemKeyPedido); if(!mk) return;
  var eraNuevo=(bcManualMatches[mk]===-1);
  bcSetManualMatch(mk, eraNuevo?null:-1);
  // Solo repintar el pedido (liviano). La comparativa/lista se refrescan al visitarlas.
  try{ bcRenderPedidos(); }catch(e){}
  try{ if(typeof bcRenderFloating==='function') bcRenderFloating(); }catch(e){}
  if(typeof toast==='function') toast(eraNuevo?'Se quitó la marca de nuevo':'Marcado como producto NUEVO — se creará al confirmar el pedido', eraNuevo?'twarn':'tok');
}

function bcRemoveItemPedido(k, key){
  if(bcPedidos[k]) delete bcPedidos[k].items[key];
  draftSave(); // 🛠️ 2026-08 AUDITORÍA: persistir el borrado (antes reaparecía al recargar)
  bcRenderFloating();
  bcRenderPedidos();
  // Refresh current view to update qty inputs
  if(bcCurrentTab==='comparar') bcRenderComparativa();
  else if(bcCurrentTab==='lista'&&bcCurrentProv) bcRenderListaCompleta(bcCurrentProv);
}

function bcLimpiarPedido(k){
  if(bcPedidos[k]) bcPedidos[k].items={};
  draftSave(); // 🛠️ 2026-08 AUDITORÍA: persistir la limpieza (antes el pedido confirmado seguía vivo en el borrador de la nube)
  bcRenderFloating();
  bcRenderPedidos();
  if(bcCurrentTab==='comparar') bcRenderComparativa();
  else if(bcCurrentTab==='lista'&&bcCurrentProv) bcRenderListaCompleta(bcCurrentProv);
}

// ── BARRA FLOTANTE ───────────────────────────────────────────────
function bcRenderFloating(){
  var bar=document.getElementById('bcFloatingBar');
  if(!bar) return;
  var keys=Object.keys(bcPedidos).filter(function(k){
    return Object.values(bcPedidos[k].items||{}).some(function(i){return i.qty>0;});
  });
  if(!keys.length){bar.style.display='none';return;}
  bar.style.display='flex';
  var html='';
  keys.forEach(function(k){
    var sel=Object.values(bcPedidos[k].items).filter(function(i){return i.qty>0;});
    var total=sel.reduce(function(s,i){return s+(+i.precio||0)*i.qty;},0);
    var units=sel.reduce(function(s,i){return s+i.qty;},0);
    html+='<div class="bc-float-badge" data-k="'+k+'" '+
      'style="display:flex;align-items:center;gap:.4rem;background:var(--sur);border:1.5px solid var(--acc);border-radius:20px;padding:.3rem .75rem;cursor:pointer;box-shadow:0 2px 12px rgba(0,0,0,.4);white-space:nowrap">'+
      '<span style="font-size:.72rem;font-weight:700;color:var(--acc)">'+k+'</span>'+
      '<span style="font-size:.65rem;color:var(--tx3)">'+sel.length+'p &bull; '+units+'u</span>'+
      '<span style="font-size:.78rem;font-weight:700;color:var(--green)">u$d '+total.toFixed(2)+'</span>'+
      '<span style="font-size:.6rem;color:var(--acc)">&#8595; ver</span>'+
    '</div>';
  });
  bar.innerHTML=html;
  bar.querySelectorAll('.bc-float-badge').forEach(function(el){
    el.addEventListener('click',function(){bcScrollToPedido(this.dataset.k);});
  });
}

function bcScrollToPedido(k){
  // Ensure pedidos are rendered before scrolling
  bcRenderPedidos();
  var el=document.getElementById('bcped-'+k);
  if(!el) return;
  // FIX (2026-06): guardar la posición de TODOS los posibles scrollers (no adivinar uno).
  // Así "Volver" restaura exactamente donde estabas, sea el window, el <html> o .main-content.
  var scrollers=[window, document.scrollingElement, document.documentElement, document.querySelector('.main-content')]
    .filter(function(s,i,a){return s && a.indexOf(s)===i;});
  var saved=scrollers.map(function(s){return s===window ? (window.scrollY||window.pageYOffset||0) : (s.scrollTop||0);});
  el.scrollIntoView({behavior:'smooth',block:'start'});
  // Mostrar botón volver después del scroll
  setTimeout(function(){
    var existing=document.getElementById('bcVolverBtn');
    if(existing) existing.remove();
    var btn=document.createElement('button');
    btn.id='bcVolverBtn';
    btn.innerHTML='&#8593; Volver a donde estaba';
    btn.style.cssText='position:fixed;bottom:70px;right:16px;z-index:9999;'+
      'background:var(--sur);border:1.5px solid var(--acc);border-radius:20px;'+
      'color:var(--acc);font-size:.75rem;font-weight:700;padding:.35rem .85rem;'+
      'cursor:pointer;box-shadow:0 2px 12px rgba(0,0,0,.4);white-space:nowrap';
    btn.onclick=function(){
      scrollers.forEach(function(s,i){
        try{
          if(s===window) window.scrollTo({top:saved[i],behavior:'smooth'});
          else s.scrollTo({top:saved[i],behavior:'smooth'});
        }catch(e){ if(s!==window) s.scrollTop=saved[i]; }
      });
      setTimeout(function(){btn.remove();},700);
    };
    document.body.appendChild(btn);
    // Auto-ocultar después de 12 segundos
    setTimeout(function(){if(btn.parentNode)btn.remove();},12000);
  },600);
}

// ── EXPORT / CONFIRM ────────────────────────────────────────────
// MEJORA 2026-06: exportar todo el borrador a Excel/CSV
function bcExportarBorradorCSV(){
  var keys=Object.keys(bcPedidos||{});
  var rows=[['Proveedor','Producto proveedor','Match catalogo','Cantidad','Precio USD','Subtotal USD']];
  var totalGen=0, count=0;
  keys.forEach(function(k){
    var sel=Object.values((bcPedidos[k]||{}).items||{}).filter(function(it){return it.qty>0;});
    sel.forEach(function(it){
      var m=_bcProdDeLinea(k, it);   // 2026-12-23: el mismo producto que muestra el pedido y que se confirma
      var matchTxt=m?(((m.empresa||'')+' '+_prodMl(m)).trim()):'(sin equiparar)';
      var sub=(+it.precio||0)*(it.qty||0); totalGen+=sub; count++;
      // coma decimal: el Excel en español toma "12.50" como texto y no suma
      rows.push([k, it.nombre, matchTxt, it.qty, (+it.precio||0).toFixed(2).replace('.',','), sub.toFixed(2).replace('.',',')]);
    });
  });
  if(!count){ toast('No hay items en el borrador','twarn'); return; }
  rows.push([]);
  rows.push(['','','','','TOTAL', totalGen.toFixed(2).replace('.',',')]);
  var csv=rows.map(function(r){
    return r.map(function(c){
      var s=String(c==null?'':c);
      if(/[",;\n]/.test(s)){ s='"'+s.replace(/"/g,'""')+'"'; }
      return s;
    }).join(';');
  }).join('\n');
  try{
    var blob=new Blob(['\ufeff'+csv], {type:'text/csv;charset=utf-8;'});
    var url=URL.createObjectURL(blob);
    var a=document.createElement('a');
    a.href=url;
    a.download='borrador_compras_'+((typeof _hoyAR==='function')?_hoyAR():new Date().toISOString().slice(0,10))+'.csv';
    document.body.appendChild(a); a.click();
    setTimeout(function(){ if(a.parentNode)a.parentNode.removeChild(a); URL.revokeObjectURL(url); }, 600);
    toast('CSV exportado ✓ ('+count+' items)','tok');
  }catch(e){ toast('No se pudo exportar el CSV','terr'); }
}

function bcExportPedidoWA(k){
  var sel=Object.values(bcPedidos[k]&&bcPedidos[k].items||{}).filter(function(i){return i.qty>0;});
  if(!sel.length){toast('Pedido vacio','twarn');return;}
  var total=sel.reduce(function(s,i){return s+(+i.precio||0)*i.qty;},0);
  var lines=['*Pedido '+k+'*',''];
  // 2026-12-23: con el código del proveedor (dos tamaños con el mismo nombre cortado se distinguen por el código)
  sel.forEach(function(it){ var cod=it.codigo||(_bcProvItDe(k,it).codigo)||''; lines.push('• '+(cod?'['+cod+'] ':'')+it.nombre+' x'+it.qty+' = u$d '+((+it.precio||0)*it.qty).toFixed(2));});
  lines.push('');lines.push('*TOTAL: u$d '+total.toFixed(2)+'*');
  var texto=lines.join('\n');
  // Intentar clipboard nativo
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(texto).then(function(){
      toast('Copiado para WhatsApp','tok');
    }).catch(function(){
      _bcShowTextoModal('Pedido '+k+' — copialo manualmente',texto);
    });
  } else {
    _bcShowTextoModal('Pedido '+k+' — copialo manualmente',texto);
  }
}

function _bcShowTextoModal(titulo,texto){
  var existente=document.getElementById('_moBcTexto');
  if(existente)existente.remove();
  var mo=document.createElement('div');
  mo.id='_moBcTexto';
  mo.className='mo open';
  mo.style.zIndex='10001';
  var h="<div class='md' style='max-width:520px;width:96%;display:flex;flex-direction:column'>";
  h+="<div class='mh'><div class='mtt'>"+_admEsc(titulo)+"</div>";
  h+="<button class='btn btn-g xb' onclick='var _m=document.getElementById(\"_moBcTexto\");if(_m)_m.remove()'>&#x2715;</button></div>";
  h+="<div class='mb'>";
  h+="<div style='font-size:.7rem;color:var(--tx3);margin-bottom:.5rem'>El navegador no permitió copiar automáticamente. Seleccioná el texto y copialo manualmente:</div>";
  h+="<textarea id='_bcTextoOut' rows='12' readonly style='width:100%;padding:.55rem;background:var(--sur2);border:1px solid var(--bd);border-radius:6px;color:var(--tx);font-size:.78rem;box-sizing:border-box;font-family:monospace'>"+_admEsc(texto)+"</textarea>";
  h+="</div>";
  h+="<div style='padding:.7rem;border-top:1px solid var(--bd);display:flex;gap:.5rem;justify-content:flex-end'>";
  h+="<button class='btn btn-a' onclick='_bcCopiarTextoModal()' style='font-size:.78rem'>📋 Seleccionar todo</button>";
  h+="<button class='btn btn-g' onclick='var _m=document.getElementById(\"_moBcTexto\");if(_m)_m.remove()' style='font-size:.78rem'>Cerrar</button>";
  h+="</div></div>";
  mo.innerHTML=h;
  document.body.appendChild(mo);
}

function _bcCopiarTextoModal(){
  var ta=document.getElementById('_bcTextoOut');
  if(!ta)return;
  ta.focus();
  ta.select();
  try{
    document.execCommand('copy');
    toast('Texto copiado','tok');
  }catch(e){
    toast('Seleccioná el texto manualmente','twarn');
  }
}

function bcExportPedidoPDF(k){
  var sel=Object.values(bcPedidos[k]&&bcPedidos[k].items||{}).filter(function(i){return i.qty>0;});
  if(!sel.length){toast('Pedido vacio','twarn');return;}
  var total=sel.reduce(function(s,i){return s+(+i.precio||0)*i.qty;},0);
  var units=sel.reduce(function(s,i){return s+i.qty;},0);
  var w=window.open('','_blank');
  if(!w){toast('El navegador bloqueo el popup. Permiti popups para este sitio.','twarn');return;}
  var rows=sel.map(function(it){
    return '<tr>'+
      '<td style="width:80px;color:#666;font-size:10px;white-space:nowrap">'+( it.codigo||'—')+'</td>'+
      '<td>'+it.nombre+'</td>'+
      '<td style="text-align:center;width:40px">'+it.qty+'</td>'+
      '<td style="text-align:right;width:80px">u$d '+(+it.precio||0).toFixed(2)+'</td>'+
      '<td style="text-align:right;width:80px">u$d '+((+it.precio||0)*it.qty).toFixed(2)+'</td>'+
    '</tr>';
  }).join('');
  w.document.write(
    '<html><head><meta charset="UTF-8"><title>Pedido '+k+'</title>'+
    '<style>*{box-sizing:border-box}body{font-family:Arial,sans-serif;font-size:12px;padding:20px;margin:0}'+
    'h2{font-size:16px;margin-bottom:4px}p{color:#666;font-size:11px;margin-bottom:14px}'+
    'table{width:100%;border-collapse:collapse}'+
    'th,td{border:1px solid #ddd;padding:5px 8px;font-size:11px}'+
    'th{background:#f5f5f5;font-weight:600;text-align:left}'+
    'tfoot td{font-weight:bold;background:#f5f5f5}</style>'+
    '</head><body>'+
    '<h2>Lista de pedido</h2>'+
    '<p>'+new Date().toLocaleString("es-AR",{day:"2-digit",month:"2-digit",year:"2-digit",hour:"2-digit",minute:"2-digit",timeZone:"America/Argentina/Buenos_Aires"})+' &bull; '+sel.length+' productos &bull; '+units+' u.</p>'+
    '<table><thead><tr>'+
      '<th style="width:100px;white-space:nowrap">Código</th>'+
      '<th>Producto</th>'+
      '<th style="text-align:center;width:40px">Cant</th>'+
      '<th style="text-align:right;width:80px">Precio u$d</th>'+
      '<th style="text-align:right;width:80px">Subtotal</th>'+
    '</tr></thead>'+
    '<tbody>'+rows+'</tbody>'+
    '<tfoot><tr>'+
      '<td colspan="4" style="text-align:right">TOTAL</td>'+
      '<td style="text-align:right">u$d '+total.toFixed(2)+'</td>'+
    '</tr></tfoot>'+
    '</table></body></html>');
  w.document.close();
  setTimeout(function(){w.print();},300);
}

// ═══════════════════════════════════════════════════════════════════
// 🆕 TANDA 4 (2026-07): al generar el pedido, crear los productos NUEVOS
// como OCULTOS, precargando la pantalla de edición, y sumarlos a "en viaje".
// ═══════════════════════════════════════════════════════════════════
// 🆕 2026-08: PREDATOS — deduce marca, ml, concentración, género y nombre base limpio
// desde el nombre crudo de la lista del proveedor ("PERF MASC LATTAFA THE KINGDOM EDP
// 100ML (BRANCO)" → marca LATTAFA, base "The Kingdom Branco", EDP, 100ml, masculino).
// La marca se busca en cualquier posición del texto, contra las marcas conocidas MÁS
// las empresas que ya existen en el catálogo.
function _bcPredatosDe(raw){
  var out={marca:'', base:'', conc:'', ml:null, genero:''};
  if(!raw) return out;
  var s=String(raw).trim();
  var norm=bcNorm(s);
  out.ml=_bcExtraerVolumen(s)||null;
  var cm=s.match(/\b(EAU DE PARFUM|EAU DE TOILETTE|EXTRAIT DE PARFUM|EXTRAIT|EDP|EDT|EDC|ELIXIR|PARFUM|HAIR MIST|BODY MIST)\b/i);
  if(cm){
    var c=cm[1].toUpperCase();
    out.conc = c==='EAU DE PARFUM'?'EDP'
      : c==='EAU DE TOILETTE'?'EDT'
      : (c==='EXTRAIT DE PARFUM'||c==='EXTRAIT')?'Extrait De Parfum'
      : c==='PARFUM'?'Parfum' : c==='ELIXIR'?'Elixir'
      : c==='HAIR MIST'?'Hair Mist' : c==='BODY MIST'?'Body Mist' : c;
  }
  if(/\b(fem|femme|female|mujer|dama|damas|woman|women|her)\b/.test(norm)) out.genero='fem';
  else if(/\b(masc|male|hombre|caballero|caballeros|varon|man|men|homme|him)\b/.test(norm)) out.genero='mas';
  else if(/\bunisex\b/.test(norm)) out.genero='U';
  var cand={};
  ((window._BC_MARCAS_CONOCIDAS)||[]).forEach(function(m){ var n=bcNorm(m); if(n) cand[n]=m; });
  (typeof prods!=='undefined'?(prods||[]):[]).forEach(function(p){ if(p&&p.empresa){ var e=bcNorm(p.empresa); if(e && !cand[e]) cand[e]=p.empresa; } });
  var mejorN='', spaced=' '+norm+' ';
  Object.keys(cand).forEach(function(cn){ if(cn.length>=3 && spaced.indexOf(' '+cn+' ')>=0 && cn.length>mejorN.length) mejorN=cn; });
  if(mejorN) out.marca=String(cand[mejorN]).toUpperCase();
  var b=spaced;
  if(mejorN) b=b.replace(' '+mejorN+' ',' ');
  // sacar TODAS las menciones de concentración del nombre base (puede haber más de una)
  var _concRe=/ (eau de parfum|eau de toilette|extrait de parfum|extrait|edp|edt|edc|elixir|parfum|hair mist|body mist) /g;
  b=b.replace(_concRe,' '); b=b.replace(_concRe,' ');
  b=b.replace(/ \d+([.,]\d+)? ?(ml|mls|cc) /g,' ');
  var NOISE={perf:1,perfume:1,frag:1,fragancia:1,masc:1,fem:1,dama:1,damas:1,caballero:1,caballeros:1,hombre:1,mujer:1,varon:1,unisex:1,cx:1,caja:1,und:1,unid:1,unidad:1,imp:1,importado:1,importada:1,sellado:1,sellada:1,original:1,oferta:1,promo:1,us:1,usd:1};
  var mlStr=out.ml?String(out.ml):'';
  b=b.split(' ').filter(function(w){ return w && !NOISE[w] && w!==mlStr; }).join(' ');
  out.base=formatProdNombre(b);
  return out;
}
function bcProcesarNuevoEnViaje(){
  var q=window._bcGenViajeQueue||[];
  if(!q.length){ _bcGenViajeFin(); return; }
  var curr=q[0];
  window._bcCurrGenViaje=curr;
  var hechos=window._bcGenViajeHechos||0;
  var total=hechos+q.length;
  var idx=hechos+1;

  editProdId=null;
  window._modeSavingNewProd=false;
  window._bcModeGenViaje=true;

  var _s=function(id,v){var e=document.getElementById(id);if(e)e.value=v;};
  var tit=document.getElementById("mProdTit"); if(tit)tit.textContent="🆕 Crear producto oculto ("+idx+"/"+total+")";
  // 🆕 2026-08: precargar TODOS los predatos deducidos del nombre del proveedor.
  // Antes: marca = nombre del PROVEEDOR (STAR…), y base/concentración/ml/género quedaban
  // vacíos o con sobras del último producto editado.
  var pre=(typeof _bcPredatosDe==='function')?_bcPredatosDe(curr.nombre||''):{};
  _s("fpEmp", pre.marca||"");
  _s("fpNomBase", pre.base||formatProdNombre(curr.nombre||""));
  var concEl=document.getElementById("fpConc");
  if(concEl){
    var concOk=false; for(var _ci=0;_ci<concEl.options.length;_ci++){ if(concEl.options[_ci].value===pre.conc){concOk=true;break;} }
    concEl.value=concOk?pre.conc:'EDP';
    var cmd=document.getElementById('fpConcManualDiv'); if(cmd) cmd.style.display='none';
    var cmi=document.getElementById('fpConcManual'); if(cmi) cmi.value='';
  }
  _s("fpMl", pre.ml||"");
  var genEl=document.getElementById("fpGen"); if(genEl) genEl.value=pre.genero||"U";
  var tipoEl=document.getElementById("fpTipo"); if(tipoEl && tipoEl.value!=='perfume'){ tipoEl.value='perfume'; try{ if(typeof _prodAplicarTipo==='function')_prodAplicarTipo('perfume'); }catch(e){} }
  var catRotEl=document.getElementById("fpCat"); if(catRotEl) catRotEl.value='3'; // nuevo: rotación baja hasta que venda (editable)
  if(typeof _fpAutoNombre==='function'){ _fpAutoNombre(); }
  var nomHid=document.getElementById("fpNom"); if(nomHid && !nomHid.value) nomHid.value=formatProdNombre(curr.nombre||"");
  _s("fpCI", curr.precio||"0");   // costo indumentaria = precio del proveedor (u$d)
  // 2026-12-23: antes arrancaba con logística y ganancias en 0 (el producto quedaba a precio de COSTO en los tres precios: le
  // pasó al Invictus Elixir) y siempre en Árabes. Ahora toma los de productos PARECIDOS (_bcPresetParecidos).
  var _pz=_bcPresetParecidos(pre.marca, parseFloat(curr.precio)||0);
  _s("fpCL",_pz.cl); _s("fpGM",_pz.gm); _s("fpGE",_pz.ge); _s("fpML","0");
  _s("fpSA","0"); _s("fpSO","0"); _s("fpVD","0"); _s("fpVF","0");
  _s("fpVJ", curr.qty||"0");       // EN VIAJE = lo que se pidió
  _s("fpRE","0"); _s("fpDM","0");
  _s("fpNotas","");
  var _d=document.getElementById("fpDesc"); if(_d)_d.value="";
  _s("fpImgUrl",""); _s("fpImgData","");
  var prev=document.getElementById("fpImgPreview"); if(prev){prev.src="";prev.style.display="none";}
  var cbNotas=document.getElementById("fpTieneNotas"); if(cbNotas)cbNotas.checked=false;
  var cbDesc=document.getElementById("fpTieneDesc"); if(cbDesc)cbDesc.checked=false;
  var nb=document.getElementById("fpNotasBlock"); if(nb)nb.style.display="none";
  var db=document.getElementById("fpDescBlock"); if(db)db.style.display="none";
  window._fpAcordes=[]; if(typeof fpRenderAcordes==='function')fpRenderAcordes([]);
  // categoría catálogo por defecto ÁRABE (editable)
  var catSel=document.getElementById("fpCatCatalogo");
  if(catSel){
    // la sección de la MARCA si ya hay productos de esa marca (Rabanne → Internacionales); si no, Árabes
    var _secQ=_pz.sec||'arab';
    var setArabe=function(){ var done=false; for(var i=0;i<catSel.options.length;i++){ if((catSel.options[i].value||'').toLowerCase().indexOf(_secQ)>=0){catSel.selectedIndex=i;done=true;break;} } return done; };
    if(!setArabe()) setTimeout(setArabe,350); // por si las opciones se cargan async
  }
  // modo precio dinámico
  var pmD=document.getElementById("pmDinamico"); if(pmD){pmD.checked=true; if(typeof togglePrecioMode==='function')togglePrecioMode();}

  // Cartel: se crea OCULTO
  var banner=document.getElementById("bcOcultoBanner");
  if(!banner){
    banner=document.createElement("div");
    banner.id="bcOcultoBanner";
    banner.style.cssText="background:rgba(123,97,255,.12);border:1px solid #7b61ff;border-radius:var(--r);padding:.55rem .8rem;margin-bottom:.6rem;font-size:.75rem;color:#a78bfa;line-height:1.4";
    var mb=document.querySelector("#moProd .mb");
    if(mb)mb.insertBefore(banner,mb.firstChild);
  }
  banner.innerHTML="🙈 <b>Este producto se va a crear OCULTO en el catálogo.</b><br>"+
    "Del proveedor: <b>"+(curr.nombre||"")+"</b>"+(curr.precio?" · u$d "+curr.precio:"")+
    " · se suman <b>"+(curr.qty||0)+" en viaje</b>. Revisá los datos y creá. Después podés mostrarlo desde Stock y precios."+
    (_pz.n?"<br>💲 Logística y ganancias <b>provisorias</b>, copiadas de "+_pz.n+" productos parecidos: revisalas antes de crear.":"<br>⚠️ No encontré productos parecidos: <b>cargá la ganancia</b>, si no queda al precio de costo.");
  banner.style.display="block";

  // Footer con "Crear oculto" / "Omitir" (guardando el original para restaurarlo)
  var moEl=document.getElementById("moProd");
  var mf=moEl?moEl.querySelector(".mf"):null;
  if(mf){
    if(window._bcMfOrig==null) window._bcMfOrig=mf.innerHTML;
    mf.innerHTML=
      "<button class='btn btn-g' onclick='bcOmitirNuevoEnViaje()' style='margin-right:auto'>Omitir (crear después)</button>"+
      "<button class='btn btn-a' onclick='saveProd()' style='font-weight:700'>🙈 Crear producto oculto</button>";
  }
  if(moEl) moEl.classList.add("open");
  setTimeout(function(){ if(typeof calcModalP==='function')calcModalP(); },90);
}

// 2026-12-23: valores de arranque para un producto oculto nuevo, sacados de los productos que ya hay.
//  · sección del catálogo: la que más usa la MARCA (si la marca no existe todavía → '' = Árabes, como antes)
//  · logística y ganancias: la mediana de los productos de esa sección con costo parecido (±35 %, si no ±70 %, si no toda la
//    sección); nunca 0 si hay de dónde copiar. Son provisorios: el cartel lo dice y se pueden cambiar antes de crear.
function _bcPresetParecidos(marca, costo){
  var L=(typeof prods!=='undefined'&&prods)||[];
  var mN=bcNorm(marca||''), cnt={}, sec='';
  // misma marca; si no hay, una que la contenga como palabras ("RABANNE" ↔ "PACO RABANNE")
  var _cuenta=function(ok){ L.forEach(function(p){ if(p&&p.cat_catalogo&&p.cat_catalogo!=='regaleria'&&ok(bcNorm(p.empresa||''))) cnt[p.cat_catalogo]=(cnt[p.cat_catalogo]||0)+1; }); };
  if(mN){ _cuenta(function(e){ return e===mN; });
    if(!Object.keys(cnt).length && mN.length>=4) _cuenta(function(e){ return e.length>=4 && (' '+e+' ').indexOf(' '+mN+' ')>=0 || (' '+mN+' ').indexOf(' '+e+' ')>=0 && e.length>=4; }); }
  Object.keys(cnt).forEach(function(k){ if(!sec||cnt[k]>cnt[sec]) sec=k; });
  var secQ=sec?(sec.toLowerCase().indexOf('intern')>=0?'intern':(sec.toLowerCase().indexOf('arab')>=0?'arab':sec.toLowerCase())):'';
  var base=L.filter(function(p){ return p&&(+p.costo_ind>0)&&(+p.gan_usd_may>0)&&p.cat_catalogo!=='regaleria'&&
    (!secQ||String(p.cat_catalogo||'').toLowerCase().indexOf(secQ)>=0); });
  var cerca=function(f){ return base.filter(function(p){ return !costo||Math.abs(p.costo_ind-costo)<=costo*f; }); };
  var g=cerca(0.35); if(g.length<4) g=cerca(0.7); if(g.length<4) g=base;
  var med=function(k){ var a=g.map(function(p){ return +p[k]||0; }).filter(function(x){ return x>0; }).sort(function(a,b){ return a-b; });
    if(!a.length) return 0; var m=a.length>>1; return a.length%2?a[m]:Math.round((a[m-1]+a[m])/2*100)/100; };
  return { sec:secQ, cl:String(med('costo_log')||2.5), gm:String(med('gan_usd_may')||0), ge:String(med('gan_usd_med')||0), n:g.length };
}

// Se llama desde saveProd cuando window._bcModeGenViaje está activo (tras el apiPost)
function _bcAfterCrearOculto(res){
  var newId=res&&res[0]?res[0].id:null;
  var curr=window._bcCurrGenViaje||{};
  if(newId && curr.itemId){
    // 2026-12-19: el enganche con el renglón se reintenta y, si no queda, se AVISA y se le saca al producto el "en viaje" con el
    // que nació (antes el error se tragaba: el renglón seguía sin producto, al controlar el pedido se trataba como nuevo otra vez
    // y el "en viaje" del producto oculto no bajaba nunca).
    (function(itemId, pid, qty, nom){
      var _eng=function(){ return apiPatch('pedidos_proveedor_items',{producto_id:pid,es_nuevo:false,estado_item:'macheado'},'id=eq.'+itemId); };
      _eng().catch(function(){ return new Promise(function(r){ setTimeout(r,900); }).then(_eng); }).catch(function(e){
        console.error('[bc] enganchar producto nuevo con el renglón:',e);
        var _fin=function(){ if(typeof toast==='function') toast('⚠️ "'+(nom||'El producto')+'" se creó pero NO quedó vinculado al pedido. Abrí el pedido → "Editar matches" y elegilo ahí.','terr',12000); };
        if(qty>0 && typeof patchStockFresco==='function') patchStockFresco(pid,{en_viaje:-qty},'Producto nuevo sin vincular al pedido: se saca el en viaje (Ayudante)').then(_fin,_fin); else _fin();
      });
    })(curr.itemId, newId, parseInt(curr.qty)||0, curr.nombre);
  }
  // Bonus: dejar el macheo guardado para la próxima (nombre proveedor → nuevo producto)
  if(newId && curr.nombre){
    // 2026-12-23: con la clave que usó la confirmación (la marca de "nuevo" quedó ahí; con el nombre de pantalla no se pisaba y el
    // pedido siguiente volvía a ofrecer crear OTRO producto)
    try{ var mk=curr.mk||bcNorm(curr.nombre); if(mk){ bcSetManualMatch(mk, newId); } }catch(e){}
  }
  if(typeof toast==='function') toast('Producto oculto creado ✓ (+'+(curr.qty||0)+' en viaje)','tok');
  _bcCerrarModalGenViaje();
  window._bcGenViajeHechos=(window._bcGenViajeHechos||0)+1;
  (window._bcGenViajeQueue||[]).shift();
  if((window._bcGenViajeQueue||[]).length){ setTimeout(bcProcesarNuevoEnViaje,250); }
  else { _bcGenViajeFin(); }
}

function bcOmitirNuevoEnViaje(){
  // El item queda es_nuevo=true, sin producto — se podrá crear después a mano.
  if(typeof toast==='function') toast('Salteado — lo podés crear después desde el pedido','twarn');
  _bcCerrarModalGenViaje();
  (window._bcGenViajeQueue||[]).shift();
  if((window._bcGenViajeQueue||[]).length){ setTimeout(bcProcesarNuevoEnViaje,200); }
  else { _bcGenViajeFin(); }
}

function _bcCerrarModalGenViaje(){
  window._bcModeGenViaje=false;
  if(typeof cerrarModal==='function') cerrarModal('moProd'); else { var m=document.getElementById('moProd'); if(m)m.classList.remove('open'); }
  // restaurar footer original del editor
  var mf=document.querySelector('#moProd .mf');
  if(mf && window._bcMfOrig!=null){ mf.innerHTML=window._bcMfOrig; window._bcMfOrig=null; }
  var bn=document.getElementById('bcOcultoBanner'); if(bn)bn.style.display='none';
}

function _bcGenViajeFin(){
  window._bcModeGenViaje=false;
  window._bcCurrGenViaje=null;
  window._bcGenViajeQueue=[];
  window._bcGenViajeHechos=0;
  if(typeof loadProds==='function') loadProds();
  if(window._bcVentasAggTs) window._bcVentasAggTs=0; // invalidar cache del motor
  if(typeof toast==='function') toast('Listo — productos nuevos creados y en viaje ✓','tok');
  if(typeof _bcMaybePromptDraftClose==='function') setTimeout(_bcMaybePromptDraftClose,500);
}


function bcConfirmarPedido(k){
  var sel=Object.values(bcPedidos[k]&&bcPedidos[k].items||{}).filter(function(i){return i.qty>0;});
  if(!sel.length){toast('Pedido vacio','twarn');return;}
  var total=sel.reduce(function(s,i){return s+(+i.precio||0)*i.qty;},0);
  var unidades=sel.reduce(function(s,i){return s+i.qty;},0);
  var nroSugerido='PED-'+Math.floor(100000+Math.random()*900000);

  // Pre-calcular cuántos items matchean con catálogo
  // 🛠️ 2026-08 AUDITORÍA: usar la MISMA clave que la confirmación real (_bcPedidoMK vía
  // _bcProvItDe) — antes normalizaba el título de display y el conteo del modal podía
  // decir "matcheado" para un ítem marcado NUEVO (o al revés).
  var conMatch=0,sinMatch=0;
  sel.forEach(function(it){
    var provIt=_bcProvItDe(k,it);
    var key=_bcMK(provIt)||bcNorm(it.nombre||'');
    var m=(bcManualMatches[key]===-1)?null:(bcManualMatches[key]?_bcProdGet(bcManualMatches[key]):null);
    if(!m && bcManualMatches[key]!==-1){
      m=bcFindInProds(provIt);
    }
    if(m)conMatch++;else sinMatch++;
  });

  var existente=document.getElementById('_moBcConfPed');
  if(existente)existente.remove();
  var mo=document.createElement('div');
  mo.id='_moBcConfPed';
  mo.className='mo open';
  mo.style.zIndex='10001';
  var h="<div class='md' style='max-width:480px;width:96%;display:flex;flex-direction:column'>";
  h+="<div class='mh'><div class='mtt'>📦 Confirmar pedido a "+_admEsc(k)+"</div>";
  h+="<button class='btn btn-g xb' onclick='var _m=document.getElementById(\"_moBcConfPed\");if(_m)_m.remove()'>&#x2715;</button></div>";
  h+="<div class='mb' style='display:flex;flex-direction:column;gap:.65rem'>";

  // Resumen
  h+="<div style='background:var(--sur2);border-radius:8px;padding:.6rem .8rem;display:grid;grid-template-columns:1fr 1fr 1fr;gap:.4rem;font-size:.72rem'>";
  h+="<div><div style='color:var(--tx3);font-size:.6rem;text-transform:uppercase'>Productos</div><div style='font-weight:700;font-size:.95rem'>"+sel.length+"</div></div>";
  h+="<div><div style='color:var(--tx3);font-size:.6rem;text-transform:uppercase'>Unidades</div><div style='font-weight:700;font-size:.95rem'>"+unidades+"</div></div>";
  h+="<div><div style='color:var(--tx3);font-size:.6rem;text-transform:uppercase'>Total</div><div style='font-weight:700;font-size:.95rem;color:var(--green)'>u$d "+total.toFixed(2)+"</div></div>";
  h+="</div>";

  // Match catálogo info
  h+="<div style='background:"+(sinMatch>0?'rgba(255,180,0,.08);border:1px solid rgba(255,180,0,.3)':'rgba(99,187,106,.08);border:1px solid rgba(99,187,106,.3)')+";border-radius:6px;padding:.5rem;font-size:.7rem'>";
  if(conMatch>0){h+="<div style='color:var(--green)'>✓ "+conMatch+" item(s) matcheados con catálogo</div>";}
  if(sinMatch>0){h+="<div style='color:var(--yel)'>⚠️ "+sinMatch+" item(s) <b>sin match</b> — quedarán como nuevos</div>";}
  h+="<div style='color:var(--tx3);margin-top:.3rem;font-size:.65rem'>Los matcheados suman <b>en viaje</b> al generar. Los <b>sin match</b> se crean como productos ocultos (los configurás en el paso siguiente).</div>";
  h+="</div>";

  // Nro de pedido editable (Fix #6)
  h+="<div>";
  h+="<label style='font-size:.66rem;color:var(--tx3);text-transform:uppercase;font-weight:600'>Número de pedido</label>";
  h+="<input type='text' id='_bcNroPed' value='"+nroSugerido+"' style='width:100%;padding:.5rem;background:var(--sur2);border:1px solid var(--bd);border-radius:6px;color:var(--tx);font-size:.85rem;margin-top:.2rem;box-sizing:border-box;font-family:monospace'>";
  h+="<div style='font-size:.6rem;color:var(--tx3);margin-top:.2rem'>Auto-generado. Editalo si necesitás un número específico.</div>";
  h+="</div>";

  // Notas opcionales
  h+="<div>";
  h+="<label style='font-size:.66rem;color:var(--tx3);text-transform:uppercase;font-weight:600'>Notas (opcional)</label>";
  h+="<input type='text' id='_bcNotas' placeholder='ej: Para retirar el viernes, factura a nombre de...' style='width:100%;padding:.5rem;background:var(--sur2);border:1px solid var(--bd);border-radius:6px;color:var(--tx);font-size:.85rem;margin-top:.2rem;box-sizing:border-box'>";
  h+="</div>";

  h+="</div>"; // mb

  h+="<div style='padding:.7rem;border-top:1px solid var(--bd);display:flex;gap:.5rem;justify-content:flex-end'>";
  h+="<button class='btn btn-g' onclick='var _m=document.getElementById(\"_moBcConfPed\");if(_m)_m.remove()' style='font-size:.78rem'>Cancelar</button>";
  h+="<button class='btn btn-a' onclick='_bcConfirmarPedidoFinal(\""+_admEsc(k).replace(/"/g,'\\&quot;')+"\")' style='font-size:.78rem;font-weight:600;background:var(--green);border-color:var(--green);color:#000'>✓ Confirmar pedido</button>";
  h+="</div>";
  h+="</div>";
  mo.innerHTML=h;
  document.body.appendChild(mo);
}

function _bcConfirmarPedidoFinal(k){
  var nro=(document.getElementById('_bcNroPed')||{value:''}).value.trim();
  var notas=(document.getElementById('_bcNotas')||{value:''}).value.trim()||'Creado desde Bellcito Comparador';
  if(!nro){toast('Ingresá un número de pedido','twarn');return;}

  // 🛠️ 2026-08 AUDITORÍA: anti doble-click — dos clicks rápidos pasaban los DOS chequeos de
  // nro (async) y creaban el pedido duplicado con en_viaje sumado dos veces.
  if(window._bcConfirmandoPed){ toast('Ya se está guardando el pedido…','twarn'); return; }
  window._bcConfirmandoPed=true;

  var sel=Object.values(bcPedidos[k]&&bcPedidos[k].items||{}).filter(function(i){return i.qty>0;});
  if(!sel.length){toast('Pedido vacio','twarn');window._bcConfirmandoPed=false;return;}
  var total=Math.round(sel.reduce(function(s,i){return s+(+i.precio||0)*i.qty;},0)*100)/100;

  // Producto de cada renglón, con la MISMA regla que muestra el pedido: lista propia por su producto, después el macheo
  // manual (con la clave del renglón: código en los nombres cortados) y por último el automático.
  var lineas=sel.map(function(it){
    var provIt=_bcProvItDe(k,it);
    var key=_bcMK(provIt)||bcNorm(it.nombre||'');
    var match;
    if(provIt._propio && provIt.producto_id){ match=_bcProdGet(provIt.producto_id); }   // 2026-12-23: la lista propia manda (50 / 100 ml comparten nombre)
    else if(bcManualMatches[key]===-1){ match=null; }                                   // marcado NUEVO
    else if(bcManualMatches[key]){ match=_bcProdGet(bcManualMatches[key]); }
    else { match=bcFindInProds(provIt); }
    return {it:it, provIt:provIt, mk:key, prodId:match?match.id:null};
  });

  // 2026-12-23: TODO en una sola llamada a la base (cabecera + renglones + "en viaje"), todo o nada, con identificador: si se
  // corta la señal y se toca Confirmar de nuevo, no se duplica. Mientras la función no esté instalada se usa el camino viejo.
  var _p;
  if(!window._bcSinRpcPedido){
    var firma=k+'|'+nro+'|'+lineas.map(function(l){ return (l.it.key||'')+':'+l.it.qty+':'+(+l.it.precio||0)+':'+(l.prodId||''); }).join(',');
    window._bcConfPend=window._bcConfPend||{};
    var pend=window._bcConfPend[k];
    var token=(pend && pend.firma===firma && Date.now()-pend.ts<6*3600e3) ? pend.token : ('bc-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9));
    window._bcConfPend[k]={firma:firma, token:token, ts:Date.now()};
    var payload=lineas.map(function(l){ return {key:l.it.key, nombre_proveedor:(l.provIt.nombre_proveedor||l.it.nombre), codigo:l.it.codigo||l.provIt.codigo||'', precio:(+l.it.precio||0), qty:l.it.qty, producto_id:l.prodId}; });
    var _usr=(typeof curUser!=='undefined'&&curUser)?String(curUser):null;
    _p=apiPost('rpc/pedido_proveedor_crear',{p_token:token, p_pedido:{nro_pedido:nro, proveedor:k, notas:notas}, p_items:payload, p_usuario:_usr}).then(function(res){
      if(!res || typeof res!=='object' || Array.isArray(res) || !res.ok) throw new Error((res&&(res.error||res.message))||'respuesta vacía del servidor');
      delete window._bcConfPend[k];
      var porKey={}; (res.items||[]).forEach(function(r){ porKey[r.key]=r; });
      return {nro:res.nro||nro, pedidoId:res.pedido_id, repetida:!!res.repetida,
        rows:lineas.map(function(l){ var r=porKey[l.it.key]||{}; return {it:l.it, itemId:r.item_id||null, prodId:(r.producto_id!=null?r.producto_id:null), mk:l.mk}; })};
    }, function(e){
      var m=String((e&&e.message)||e||'');
      if(/Could not find the function|PGRST202|schema cache/i.test(m)){ window._bcSinRpcPedido=true; delete window._bcConfPend[k]; return _bcConfPedidoViejo(k,nro,notas,total,lineas); }
      if(/NRO_EXISTE/.test(m)){ delete window._bcConfPend[k]; toast('Ya existe un pedido con número '+nro+' — elegí otro','terr'); return null; }
      if(/Sin conexión|Failed to fetch|NetworkError|timeout|abort/i.test(m)){
        toast('⚠️ Se cortó la conexión y no sé si el pedido '+nro+' entró. Tocá «Confirmar» de nuevo con el MISMO número: si ya había entrado no se duplica.','terr',12000);
        return null;
      }
      delete window._bcConfPend[k];
      toast('No se guardó el pedido: '+m+'. Tu borrador sigue intacto.','terr',9000);
      return null;
    });
  } else {
    _p=_bcConfPedidoViejo(k,nro,notas,total,lineas);
  }

  _p.then(function(result){
    window._bcConfirmandoPed=false;
    if(!result)return;
    var _m=document.getElementById('_moBcConfPed');if(_m)_m.remove();
    // 🛠️ 2026-08 AUDITORÍA: si alguna línea NO se pudo guardar, dejar SOLO esas en el
    // borrador (las OK ya están en el pedido) y avisar claro — antes quedaba todo a medias
    // y reintentar con otro número duplicaba las líneas que sí habían entrado.
    var _fallas=(result.rows||[]).filter(function(r){return r._fail;});
    if(_fallas.length){
      if(bcPedidos[k]&&bcPedidos[k].items){
        (result.rows||[]).forEach(function(r){ if(!r._fail && r.it && r.it.key) delete bcPedidos[k].items[r.it.key]; });
      }
      draftSave(); bcRenderFloating(); bcRenderPedidos();
      toast('⚠️ '+_fallas.length+' línea(s) NO entraron en el pedido '+result.nro+'. Quedaron en el borrador: confirmalas de nuevo con OTRO número.','terr');
      return;
    }
    toast('Pedido '+result.nro+' guardado ✓','tok');

    // Guardar como borrador comprasItems
    var oldItems=typeof comprasItems!=='undefined'?comprasItems:[];
    comprasItems=sel.map(function(it){
      return {nombre_proveedor:it.nombre,codigo:it.codigo||'',marca:k,precio_usd:it.precio,qty:it.qty,
        selected:true,catalogo_match:null,stock_actual:null,vendidos:0,
        es_nuevo:true,priority:'all',reasons:'',_diffs:[],producto_id:null,
        estado_item:'pendiente',observacion:''};
    });
    if(typeof draftSave==='function') draftSave();
    comprasItems=oldItems;

    // Limpiar el pedido del proveedor confirmado
    bcLimpiarPedido(k);

    // TANDA 4 (2026-07): crear los productos NUEVOS como ocultos y sumarlos en viaje
    var _nuevos=(result.rows||[]).filter(function(r){return !r.prodId && r.itemId;});
    if(_nuevos.length){
      window._bcGenViajeQueue=_nuevos.map(function(r){return {nombre:r.it.nombre,marca:k,precio:r.it.precio,qty:r.it.qty,itemId:r.itemId,mk:r.mk};});
      window._bcGenViajeHechos=0;
      toast('Vas a crear '+_nuevos.length+' producto(s) nuevo(s) — se crean ocultos','twarn');
      setTimeout(bcProcesarNuevoEnViaje,450);
      return;
    }

    // Fix #9: Preguntar qué hacer con el borrador si todos los proveedores fueron confirmados
    _bcMaybePromptDraftClose();
  }).catch(function(err){window._bcConfirmandoPed=false;toast('Error: '+(err&&err.message||'desconocido'),'terr');console.error(err);});
}

// Camino viejo (varias escrituras sueltas): solo mientras la base no tenga pedido_proveedor_crear.
function _bcConfPedidoViejo(k,nro,notas,total,lineas){
  return apiGet('pedidos_proveedor','select=id&nro_pedido=eq.'+encodeURIComponent(nro)).then(function(existe){
    if(Array.isArray(existe)&&existe.length){
      toast('Ya existe un pedido con número '+nro+' — elegí otro','terr');
      return null;
    }
    return apiPost('pedidos_proveedor',{
      nro_pedido:nro, proveedor:k,
      fecha_pedido:(typeof _hoyAR==='function')?_hoyAR():(function(){var d=new Date();d.setHours(d.getHours()-3);return d.toISOString().slice(0,10);})(),
      total_usd:total, estado:'pendiente',
      notas:notas
    }).then(function(res){
      var pedidoId=res&&res[0]?res[0].id:null;
      if(!pedidoId){toast('Error guardando pedido en DB','terr');return null;}
      var proms=lineas.map(function(l){
        var it=l.it, prodId=l.prodId;
        return apiPost('pedidos_proveedor_items',{
          pedido_id:pedidoId, nombre_proveedor:(l.provIt.nombre_proveedor||it.nombre), marca:k,
          precio_usd:(+it.precio||0), cantidad_pedida:it.qty, cantidad_recibida:0,
          codigo_proveedor:it.codigo||'', producto_id:prodId,
          es_nuevo:!prodId, estado_item:(prodId?'borrador_match':'pendiente'), observacion:''
        }).then(function(ir){
          return {it:it, itemId:(ir&&ir[0]?ir[0].id:null), prodId:prodId, mk:l.mk};
        }).catch(function(e){
          console.error('[bc confirm] línea falló:',it.nombre,e);
          return {it:it, itemId:null, prodId:prodId, mk:l.mk, _fail:true, _key:it.key};
        });
      });
      return Promise.all(proms).then(function(rows){
        var viaje={};
        rows.forEach(function(r){ if(!r._fail && r.prodId && r.itemId) viaje[r.prodId]=(viaje[r.prodId]||0)+(r.it.qty||0); });
        var _ok=rows.filter(function(r){ return !r._fail && r.itemId; });
        if(!_ok.length){
          return apiDelete('pedidos_proveedor','id=eq.'+pedidoId).catch(function(e){ console.error('[bc confirm] borrar cabecera vacía:',e); }).then(function(){
            toast('⚠️ No se pudo guardar ningún renglón: el pedido '+nro+' NO se creó. Tu borrador sigue intacto, probá de nuevo.','terr',9000);
            return null;
          });
        }
        var _pTot=Promise.resolve();
        if(_ok.length<rows.length){
          var _totOk=Math.round(_ok.reduce(function(t,r){ return t+(+r.it.precio||0)*(r.it.qty||0); },0)*100)/100;
          _pTot=apiPatch('pedidos_proveedor',{total_usd:_totOk},'id=eq.'+pedidoId).catch(function(e){ console.error('[bc confirm] corregir total:',e); });
        }
        var _nomDe=function(pid){ var r=rows.filter(function(x){ return String(x.prodId)===String(pid); })[0]; return (r&&r.it&&r.it.nombre)||('producto '+pid); };
        // sin reintento a ciegas: si la respuesta se perdió, reintentar lo sumaba dos veces
        var vp=Object.keys(viaje).map(function(pid){
          return patchStockFresco(parseInt(pid),{en_viaje:+viaje[pid]},'Pedido '+nro+' — en viaje (Ayudante)')
            .catch(function(e){ console.error('[bc confirm] en_viaje:',e); toast('⚠️ No sé si se sumó "en viaje" de '+_nomDe(pid)+' (+'+viaje[pid]+' u.). Revisalo en Historial de stock antes de cargarlo a mano.','terr',12000); });
        });
        return Promise.all(vp.concat([_pTot])).then(function(){ return {nro:nro,pedidoId:pedidoId,rows:rows}; });
      });
    });
  });
}

// Fix #9: si después de confirmar no quedan items pendientes en ningún proveedor, preguntar
function _bcMaybePromptDraftClose(){
  var totalPendientes=0;
  Object.keys(bcPedidos||{}).forEach(function(k){
    var its=Object.values((bcPedidos[k]||{}).items||{});
    its.forEach(function(it){if((it.qty||0)>0)totalPendientes++;});
  });
  if(totalPendientes>0)return; // todavía hay pedidos en armado

  if(drafts.length<=1)return; // si es el único borrador no preguntamos (no se puede borrar)

  setTimeout(function(){
    bellConfirm('✅ Todos los proveedores fueron confirmados.\n\n¿Cerrar este borrador y crear uno nuevo para el próximo pedido?', function(){
    var idCerrar=activeDraftId;
    // Primero la lápida y sacarlo de memoria, así el guardado del borrador nuevo no lo vuelve a subir
    drafts=drafts.filter(function(d){return d.id!==idCerrar;});
    _bcTomb[idCerrar]=Date.now(); _bcTombGuardarLocal();
    try{ clearTimeout(_draftTimer); }catch(e){}
    // Crear nuevo borrador y activarlo (draftNew persiste: ya sin el viejo)
    draftNew();
    _bcTombSubir();
    _bcBorrarDraftEnBase(idCerrar, 0);
    try{localStorage.setItem('belleDrafts',JSON.stringify(drafts));}catch(e){}
    draftRenderTabs();
    toast('Borrador cerrado, nuevo creado','tok');
    });
  },300);
}














var bcSearchComp="";
var bcBrandComp="";
var bcSearchLista={};
var bcBrandLista={};
var bcFiltroNuestras={};

// ═══════════════════════════════════════════════════════════════
// DISPLAY HELPERS: Title Case, Search, Brand Filter
// ═══════════════════════════════════════════════════════════════

function bcTitleCase(s){
  if(!s) return s;
  // Keep EDP/EDT/EAU/ML/etc uppercase, title-case everything else
  var upperWords = /^(EDP|EDT|EDC|EAU|DE|PARFUM|EXTRAIT|ELIXIR|ML|KIT|\d+ML)$/i;
  return s.replace(/\w+/g, function(w){
    if(upperWords.test(w)) return w.toUpperCase();
    var low=['de','la','el','al','du','le','les','van','von','di','da','for','y','e'];
    return low.indexOf(w.toLowerCase())>=0 ? w.toLowerCase() :
      w.charAt(0).toUpperCase()+w.slice(1).toLowerCase();
  });
}

// Extract brand from item (use .marca if set by parser, else first word)
function bcGetBrand(item){
  if(item.marca && item.marca.trim()) return item.marca.trim();
  var n=(item.nombre_proveedor||'').trim();
  // First word before space
  return n.split(/\s+/)[0].toUpperCase();
}

// Get all brands across a provider's items
function bcGetBrandsFor(provKey){
  var brands={};
  (bcProveedores[provKey]||[]).forEach(function(it){
    var b=bcGetBrand(it);
    if(b) brands[b]=true;
  });
  return Object.keys(brands).sort();
}

// Get our catalog brands from loaded products (global window.allProds or cached)
function bcGetCatalogBrands(){
  var brands={};
  var src=window._allProds||(typeof prods!=="undefined"?prods:[]);
  if(Array.isArray(src)){
    src.forEach(function(p){
      if(p&&p.empresa) brands[p.empresa.toUpperCase().trim()]=true;
    });
  }
  return Object.keys(brands).sort();
}

// ── SEARCH & FILTER STATE ────────────────────────────────────────
// ── COMPARATIVA CON BÚSQUEDA Y FILTROS ──────────────────────────

// ════════════════════════════════════════════════════════════════
// COMPARATIVA — REDISEÑADA 2026-05-14
// Separa los productos en 3 secciones:
//   1. En catálogo (matcheados con tu BD)
//   2. No en catálogo pero comparables (en 2+ proveedores)
//   3. Solo en 1 proveedor (no comparables)
// Filtros poderosos para enfocar la vista.
// ════════════════════════════════════════════════════════════════
window._bcCmpVista       = window._bcCmpVista       || 'todas';    // todas | catalogo | comparables | unicos | conDif | mejorPrecio
window._bcCmpFiltroStock = window._bcCmpFiltroStock || 'todos';    // todos | sin | bajo | con
window._bcCmpFiltroCat   = window._bcCmpFiltroCat   || 'todas';    // todas | S | 1 | 2 | ... (categoría del catálogo)
window._bcCmpFiltroGen   = window._bcCmpFiltroGen   || 'todos';    // 🆕 2026-08: todos | fem | mas | U
window._bcCmpFiltroMarca = window._bcCmpFiltroMarca || '';         // 🆕 2026-08: '' | marca (mayúsculas)
// 🛠️ 2026-08 AUDITORÍA: cambiar de vista resetea los filtros de stock/categoría cuando la
// vista nueva NO los muestra — antes quedaban activos e INVISIBLES ("el chip dice 57 y no
// aparece nada" porque un filtro de stock oculto vaciaba la lista).
function bcSetVistaComp(v){
  window._bcCmpVista=v;
  if(v!=='todas' && v!=='catalogo' && v!=='mejorPrecio'){
    window._bcCmpFiltroStock='todos';
    window._bcCmpFiltroCat='todas';
  }
  bcRenderComparativa();
}
window._bcCmpExpandidas  = window._bcCmpExpandidas  || {};         // {secciones expandidas/colapsadas}

// 🆕 2026-08: detectar la MARCA dentro de un texto (marcas conocidas + empresas del catálogo,
// en cualquier posición; gana la más larga). Con caché del set de candidatas.
function _bcMarcaCandSet(){
  var n=(typeof prods!=='undefined'&&prods)?prods.length:0;
  var c=window._bcMarcaCandCache;
  if(c && c.n===n) return c.map;
  var map={};
  ((window._BC_MARCAS_CONOCIDAS)||[]).forEach(function(m){ var k=bcNorm(m); if(k&&k.length>=3) map[k]=m; });
  (typeof prods!=='undefined'?(prods||[]):[]).forEach(function(p){ if(p&&p.empresa){ var e=bcNorm(p.empresa); if(e&&e.length>=3&&!map[e]) map[e]=p.empresa; } });
  window._bcMarcaCandCache={n:n,map:map};
  return map;
}
function _bcMarcaDeTexto(txt){
  var map=_bcMarcaCandSet(); var spaced=' '+bcNorm(txt||'')+' '; var best='';
  for(var k in map){ if(k.length>best.length && spaced.indexOf(' '+k+' ')>=0) best=k; }
  return best?String(map[best]).toUpperCase():'';
}
// 🆕 2026-08: género de una fila del comparador: del catálogo si está macheada, si no
// se deduce de las palabras del nombre (fem/masc/dama/caballero/homme/femme...).
function _bcGenDeTexto(txt){
  var hay=' '+bcNorm(txt||'')+' ';
  if(/ (fem|femme|female|mujer|dama|damas|woman|women|her) /.test(hay)) return 'fem';
  if(/ (masc|male|hombre|caballero|caballeros|varon|man|men|homme|him) /.test(hay)) return 'mas';
  if(/ unisex /.test(hay)) return 'U';
  return '';
}
// 2026-12-22 (Ger): machear respetando el género. Si la lista dice FEM / MASC / UNI (o femme, woman, homme…) y en el
// catálogo hay el mismo nombre en femenino y masculino, gana el del mismo género (después unisex, al final el opuesto).
function _bcGenItem(item){
  if(!item) return '';
  var g=String(item.genero||'');
  if(g==='fem'||g==='mas'||g==='U') return g;
  var t=' '+(item.nombre_proveedor||'')+' '+(item.nombre_norm||'')+' ';
  return _bcGenDeTexto(t) || (/ uni /.test(' '+bcNorm(t)+' ')?'U':'');   // "PERF UNI" de las listas
}
// la clave con que bcFindInProds guarda su resultado (nombre + género de la lista, si lo dice)
// 2026-12-23: la clave lleva también la marca que viene aparte (NEBULA, Excel con columna Marca: dos "VANILLA EDP" de marcas
// distintas compartían el resultado) y el código en los nombres cortados (50 / 100 ml con el mismo nombre cortado)
function _bcFindKey(item){
  var n=bcNorm((item&&(item.nombre_norm||item.nombre_proveedor))||''); if(!n) return '';
  var g=_bcGenItem(item), k=n;
  var m=bcNorm((item&&item.marca)||''); if(m && n.indexOf(m)!==0 && n.indexOf(' '+m+' ')<0) k+='\u0002'+m;
  if(item && item._truncado && item.codigo) k+='\u0003'+item.codigo;
  return g?k+'\u0001'+g:k;
}
// puntaje del macheo de un renglón, tal como lo decidió bcFindInProds (1 si es manual o de la lista propia)
function _bcScoreDe(item, match){
  if(!item) return 0;
  if(item._propio && item.producto_id) return 1;
  var man=_bcManualDe(item); if(man.val && man.val!==-1) return 1;
  var sc=window._bcFindScoreCache||{}, k=_bcFindKey(item);
  if(sc.hasOwnProperty(k)) return sc[k];
  if(match){ var pFull=(match.empresa||'')+' '+(match.nombre||'')+(match.ml?(' '+match.ml+'ml'):''); return bcSim(bcNorm(pFull), bcNorm(item.nombre_norm||item.nombre_proveedor||'')); }
  return 0;
}
function _bcGenProdM(p){ return _bcGenDeProd(p) || _bcGenDeTexto((p&&p.nombre)||''); }
function _bcGenRank(ig, pg){ if(!ig) return 0; if(!pg) return 1; if(ig===pg) return 0; if(ig==='U'||pg==='U') return 1; return 2; }
// 2026-12-23 (auditoría del Ayudante): la concentración, las versiones (Elixir / Intense / Absolu / Extreme) y el tamaño también
// separan productos. Con la lista real de STAR: "Le Male Elixir Parfum" iba al Le Male EDT, "Sauvage EDP" al Sauvage EDT,
// "9PM 150 ml" al de 100 ml, "Eros Pour Femme" al Eros de hombre. Antes estas palabras se tiraban como "relleno".
// Familias: T = EDT · C = EDC / colonia · D = EDP · P = Parfum / Extrait.
// del ítem del proveedor: lo que diga el renglón ("... ELIXIR PARFUM 100ML" → P; "... ELIXIR EDP" → D: la sigla manda)
function _bcConcItem(t){
  var s=' '+bcNorm(t||'')+' ';
  if(/ (edt|toilette) /.test(s)) return 'T';
  if(/ (edc|cologne) /.test(s)) return 'C';
  if(/ (exdp|extrait|extract) /.test(s)) return 'P';
  if(/ (edp|eau de parfum) /.test(s)) return 'D';
  if(/ (parfum|parfume) /.test(s)) return 'P';
  return '';   // "ELIXIR" solo es la versión (lo controla _bcVersionChoca), no dice la concentración
}
// del producto: lo cargado después de la barra ("Nombre | EDP"); sin barra no se sabe
function _bcConcProd(p){
  var n=String((p&&p.nombre)||''); var i=n.indexOf('|'); if(i<0) return '';
  var t=n.slice(i+1);
  // "Nombre | Elixir" en el catálogo es la versión, no la concentración (Odyssey Mandarin Sky | Elixir = "… ELIXIR EDP" de la lista)
  if(/^\s*elixir\s*(\||$)/i.test(t)) return '';
  return _bcConcItem(t);
}
// palabras de versión: si una de las dos las nombra y la otra no, son productos distintos (Le Male ≠ Le Male Elixir)
var _BC_VERS=['elixir','intense','intenso','absolu','absolute','extreme','overdose'];
function _bcVersiones(t){ var s=' '+bcNorm(t||'').replace(/\b(parfum|parfume) intense\b/g,'parfum')+' ', o={}; _BC_VERS.forEach(function(w){ if(s.indexOf(' '+w+' ')>=0) o[w]=1; }); return o; }
function _bcVersionChoca(provTxt, catTxt){
  var a=_bcVersiones(provTxt), b=_bcVersiones(catTxt), cw=bcNorm(catTxt||'').split(' '), pw=bcNorm(provTxt||'').split(' ');
  function hay(w, ws){ for(var j=0;j<ws.length;j++){ if(ws[j]===w || (typeof _bcWordsCercanas==='function' && _bcWordsCercanas(w, ws[j]))) return true; } return false; }
  for(var w in a){ if(!b[w] && !hay(w, cw)) return true; }
  for(var w2 in b){ if(!a[w2] && !hay(w2, pw)) return true; }
  return false;
}
// 2026-12-23 (mejora): aviso rojo en la Lista cuando el producto equiparado (a mano, por ejemplo) no es el mismo frasco
function _bcChocaTag(it, p){
  try{
    if(!it||!p) return '';
    var raw=(it.marca?it.marca+' ':'')+(it.nombre_norm||it.nombre_proveedor||'');
    var r=_bcChoca(raw, it, p, _bcCatInfo(p)); if(!r) return '';
    var T={conc:'otra concentración', version:'otra versión', ml:'otro tamaño', genero:'otro género'};
    var cn={T:'EDT',C:'EDC',D:'EDP',P:'Parfum'};
    var det=r==='conc'?(' ('+(cn[_bcConcItem(raw)]||'?')+' ≠ '+(cn[_bcConcProd(p)]||'?')+')'):r==='ml'?(' ('+(_bcExtraerVolumen(raw)||'?')+' ≠ '+((_bcCatInfo(p).vol)||'?')+' ml)'):'';
    return ' <span title="Revisá la equiparación: el renglón del proveedor y el producto no parecen el mismo frasco" style="background:rgba(239,68,68,.15);color:#ef4444;border:1px solid rgba(239,68,68,.4);border-radius:8px;padding:0 .3rem;font-size:.56rem;font-weight:700;white-space:nowrap">⚠️ '+T[r]+det+'</span>';
  }catch(e){ return ''; }
}
// ¿choca el producto con el renglón? (concentración, versión, tamaño fuera de tolerancia, género opuesto)
function _bcChoca(provRaw, item, p, ci){
  var cp=_bcConcProd(p), cv=_bcConcItem(provRaw);
  if(cp && cv && cp!==cv) return 'conc';
  if(_bcVersionChoca(provRaw, (p.empresa||'')+' '+(p.nombre||''))) return 'version';
  var vP=_bcExtraerVolumen(provRaw), vC=ci?ci.vol:null;
  var esKit=/\b(kit|set)\b|\+/i.test(String(provRaw||''));   // en los kits el primer "ml" de la lista no es el del producto
  if(!esKit && vP && vC && Math.abs(vP-vC)/Math.max(vP,vC) > 0.15) return 'ml';
  var ig=_bcGenItem(item); if(ig && _bcGenRank(ig, _bcGenProdM(p))===2) return 'genero';
  return '';
}
function _bcGenDeProd(p){
  var g=String((p&&p.genero)||'');
  if(g.indexOf('♀')>=0||/^fem/i.test(g)) return 'fem';
  if(g.indexOf('♂')>=0||/^mas/i.test(g)) return 'mas';
  if(g==='U'||/^u$/i.test(g)||/unisex/i.test(g)) return 'U';
  return '';
}

// ¿El match es sospechoso? True si el nombre del proveedor tiene una palabra significativa
// (≥4 letras, que no sea concentración/tamaño/descriptor) que NO aparece en el nombre del catálogo.
// Ej: "Khamrah Waha" vs "Khamrah" → "waha" no está → sospechoso (son productos distintos).
// Se usa SOLO para el comparador (clasificación "en catálogo"), no toca el emparejador global.
function _bcMatchSospechoso(provNombre, cat){
  try{
    var STOP={ml:1,edp:1,edt:1,edc:1,eau:1,parfum:1,cologne:1,perfume:1,spray:1,tester:1,vaporisateur:1,pour:1,homme:1,femme:1,para:1,hombre:1,mujer:1,unisex:1,men:1,women:1,woman:1,'for':1,'and':1,'the':1,nuevo:1,'new':1,
      // 2026-08: palabras de packaging/marketing/genéricas que NO distinguen dos productos reales.
      caja:1,estuche:1,sellado:1,sellada:1,
      // 2026-09-16: nombres de colección/edición que el catálogo o el proveedor suelen omitir
      pride:1,edition:1,edicion:1,collection:1,coleccion:1,
      // 2026-09-16: prefijos de las listas (STAR: "PERF FEM / PERF MASC / PERF UNI") y abreviaturas de tipo
      perf:1,perfume:1,perfumes:1,uni:1,unisex:1,fem:1,masc:1,feminino:1,masculino:1,exdp:1,edp:1,edt:1,extrait:1,elixir:1,intense:1,
      selo:1,novo:1,nova:1,lacrado:1,lacrada:1,rollon:1,importado:1,importada:1,disponible:1,stock:1,unidad:1,unidades:1,oferta:1,promo:1,envio:1,garantia:1,original:1,dama:1,damas:1,caballero:1,caballeros:1,varon:1,varones:1,senor:1,senora:1,'100':1};
    var catTxt=bcNorm((cat.empresa||'')+' '+(cat.nombre||''));
    var provTxt=bcNorm(provNombre||'');
    // 2026-09-16: lo que viene entre paréntesis en la lista ("(BLACK)", "(CORAL/PINK)", "(MARROM)") es una
    // aclaración de color/caja: si el catálogo no la nombra, NO invalida el match (pero si la nombra, suma).
    var soft={}; (String(provNombre||'').match(/\(([^)]*)\)/g)||[]).forEach(function(g){ bcNorm(g).split(' ').forEach(function(w){ if(w) soft[w]=1; }); });
    var pw=provTxt.split(' ').filter(function(w){ return w.length>=4 && !STOP[w] && !soft[w] && !/^\d+(ml|g|gr|oz|cc)?$/.test(w); });
    // 2026-09-16: una palabra "falta" solo si tampoco hay una parecida (typo/variación: Badee≈Bade'e, Double≈Doble, Immortel≈Inmortal)
    var cw=catTxt.split(' ');
    function falta(w){ if(catTxt.indexOf(w)>=0) return false; if(typeof _bcWordsCercanas!=='function') return true; for(var j=0;j<cw.length;j++){ if(_bcWordsCercanas(w,cw[j])) return false; } return true; }
    for(var i=0;i<pw.length;i++){ if(falta(pw[i])) return true; }
    // 2026-09-16: numeración (I, II, III, IV… o 1, 2, 3) debe coincidir exacto: "Art of Arabia III" ≠ "Art of Arabia I"
    var RN=/^(i|ii|iii|iv|v|vi|vii|viii|ix|x|\d{1,2})$/;
    function nums(t){ return t.split(' ').filter(function(w){ return RN.test(w); }).sort().join(','); }
    var nP=nums(provTxt), nC=nums(catTxt.replace(/\d+\s?(ml|g|gr|oz|cc)\b/g,' '));
    if(nP!==nC && (nP||nC)) return true;
    // género declarado y distinto (For Him ≠ For Her, Men ≠ Women, Masc ≠ Fem) → productos distintos
    var GEN={her:'F',him:'M',his:'M',men:'M',man:'M',woman:'F',women:'F',homme:'M',femme:'F',hombre:'M',mujer:'F',masc:'M',masculino:'M',masculina:'M',fem:'F',feminino:'F',femenino:'F',femenina:'F',mens:'M',womens:'F'};
    function gen(t){ var g=null; t.split(' ').forEach(function(w){ if(GEN[w]){ g=(g==null||g===GEN[w])?GEN[w]:'X'; } }); return g; }
    var gP=gen(provTxt), gC=gen(catTxt);
    if(gP && gC && gP!=='X' && gC!=='X' && gP!==gC) return true;
    // "kit" / "set" / "pack" en uno solo de los dos → productos distintos
    var KIT=/\b(kit|set|pack|combo|pcs|pc|piezas|estuche)\b/;
    if(KIT.test(provTxt)!==KIT.test(catTxt)) return true;
  }catch(e){}
  return false;
}
function bcRenderComparativa(){
  var wrap=document.getElementById('bcCompareContent');
  if(!wrap) return;
  var keys=Object.keys(bcProveedores);
  if(keys.length<2){
    wrap.innerHTML='<div class="empty" style="padding:1.5rem">Cargá al menos 2 proveedores para ver la comparativa.</div>';
    return;
  }

  var rows = bcGetMatches();
  var simMin = (parseFloat((document.getElementById('comprasSimilitud')||{value:90}).value)||90)/100;
  // Umbral para considerar un item "en catálogo": respeta el % de Similitud (y baja a 75% si activás "Parciales").
  // Así un match flojo (ej: "Khamrah Waha" ~ "Khamrah Qahwa") NO se cuenta como del catálogo si no llega al %.
  var _bcAllowParcial = !!((document.getElementById('bcAllowParcial')||{}).checked);
  var _bcCatThr = _bcAllowParcial ? 0.75 : simMin;

  // ═══ PASO 1: enriquecer cada row con datos de matcheo y stock ═══
  var enriched = rows.map(function(r){
    // 2026-12-23: se machea con el renglón REAL de la lista (con su marca, género, código y si es de la lista propia), como
    // en la Lista y en la confirmación. Antes se armaba uno con solo el nombre: no veía los macheos guardados por código,
    // perdía la marca aparte (NEBULA) y el género (MEGA), y dejaba en la memoria un resultado que después veían las demás vistas.
    var _rIt = (bcProveedores[r.baseKey]||[])[r.baseIdx] || {nombre_norm:r.nombre, nombre_proveedor:r.nombre};
    var mk = _bcMK(_rIt);
    var _man = _bcManualDe(_rIt);
    var manualRej = (_man.val===-1);
    var manualPid = (!manualRej && _man.val) ? _man.val : null;
    var matchCat = manualRej ? null : bcFindInProds(_rIt);
    var matchScore = matchCat ? _bcScoreDe(_rIt, matchCat) : 0;

    // Cuántos proveedores tienen este producto (2026-12-23: un precio en 0 = sin precio, no cuenta como el más barato)
    var provsConProd = keys.filter(function(k){return r[k] && (+r[k].precio||0)>0;});
    var precios = provsConProd.map(function(k){return r[k].precio;});
    var minP = precios.length ? Math.min.apply(null, precios) : null;
    var maxP = precios.length ? Math.max.apply(null, precios) : null;
    var difPct = (minP && maxP && maxP > minP) ? ((maxP-minP)/maxP*100) : 0;

    return {
      row: r,
      mk: mk,
      matchCat: matchCat,
      manualPid: manualPid,
      matchScore: matchScore,
      matchPct: Math.round(matchScore*100),
      provsConProd: provsConProd,
      numProvs: provsConProd.length,
      minPrecio: minP,
      maxPrecio: maxP,
      difPct: difPct,
      // categorización — "en catálogo" solo si: llega al umbral de similitud Y no es un match sospechoso
      // (palabra distinta que el catálogo no tiene). Los matches manuales que vos linkeaste siempre valen.
      esCatalogo: !!matchCat && (manualPid ? true : (matchScore >= _bcCatThr && !_bcMatchSospechoso(r.nombre, matchCat))),
      esComparable: provsConProd.length >= 2,
      esUnico: provsConProd.length === 1
    };
  });

  // ═══ PASO 2: clasificar en 3 grupos ═══
  var enCatalogo = enriched.filter(function(e){return e.esCatalogo;});
  var comparablesNoCat = enriched.filter(function(e){return !e.esCatalogo && e.esComparable;});
  var unicos = enriched.filter(function(e){return !e.esCatalogo && e.esUnico;});

  // ═══ PASO 3: stats globales ═══
  var stats = {
    total: enriched.length,
    enCat: enCatalogo.length,
    cmpNoCat: comparablesNoCat.length,
    unicos: unicos.length,
    sinStock: enCatalogo.filter(function(e){return (e.matchCat.stock_actual||0)===0;}).length,
    bajoStock: enCatalogo.filter(function(e){var s=e.matchCat.stock_actual||0;return s>0 && s<=3;}).length,
    conStock: enCatalogo.filter(function(e){return (e.matchCat.stock_actual||0)>3;}).length,
    conDif: enriched.filter(function(e){return e.difPct >= 5;}).length,
    mejorPrecio: enCatalogo.filter(function(e){
      var c = e.matchCat.costo_ind||0;
      return c>0 && e.minPrecio && e.minPrecio < c*0.95;
    }).length
  };

  // ═══ PASO 4: aplicar filtros (vista + stock) ═══
  var vista = window._bcCmpVista;
  var fStock = window._bcCmpFiltroStock;
  var fCat = window._bcCmpFiltroCat;
  function _bcCatNorm(c){ return String(c==null?'':c).replace('.0','').trim().toUpperCase(); }
  function pasaFiltroCat(e){
    if(fCat==='todas') return true;
    if(!e.esCatalogo || !e.matchCat) return false; // por categoría solo filtramos lo que está en catálogo
    return _bcCatNorm(e.matchCat.cat)===fCat;
  }

  function pasaFiltroStock(e){
    if(!e.esCatalogo) return fStock==='todos'; // si no está en catálogo, solo pasa con "todos"
    var s = e.matchCat.stock_actual||0;
    if(fStock==='sin') return s===0;
    if(fStock==='bajo') return s>0 && s<=3;
    if(fStock==='con') return s>3;
    return true;
  }

  function pasaVista(e){
    if(vista==='todas') return true;
    if(vista==='catalogo') return e.esCatalogo;
    if(vista==='comparables') return e.esComparable && !e.esCatalogo;
    if(vista==='unicos') return e.esUnico && !e.esCatalogo;   // 2026-12-23: igual que el número del botón
    if(vista==='conDif') return e.difPct >= 5;
    if(vista==='mejorPrecio'){
      if(!e.esCatalogo) return false;
      var c = e.matchCat.costo_ind||0;
      return c>0 && e.minPrecio && e.minPrecio < c*0.95;
    }
    if(vista==='sinMatch') return !e.esCatalogo;
    return true;
  }

  // 🆕 2026-08: filtros de GÉNERO y MARCA (aplican a todas las filas: si está en catálogo
  // usa el dato del producto; si no, se deduce del nombre). Cacheado por fila.
  var fGen = window._bcCmpFiltroGen || 'todos';
  var fMarca = window._bcCmpFiltroMarca || '';
  function _eGen(e){
    if(e.row._gen !== undefined) return e.row._gen;
    var g = e.matchCat ? _bcGenDeProd(e.matchCat) : '';
    if(!g){
      var t = e.row.nombre||'';
      // 🛠️ 2026-08 AUDITORÍA: las columnas por proveedor viven en e.row[k], no en e[k]
      (e.provsConProd||[]).forEach(function(k){ if(e.row[k]) t += ' ' + (e.row[k].nombre||e.row[k].norm||''); });
      g = _bcGenDeTexto(t) || _bcGenItem((bcProveedores[e.row.baseKey]||[])[e.row.baseIdx]||{});
    }
    e.row._gen = g;
    return g;
  }
  function _eMarca(e){
    if(e.row._marca !== undefined) return e.row._marca;
    var m = (e.matchCat && e.matchCat.empresa) ? String(e.matchCat.empresa).toUpperCase() : _bcMarcaDeTexto(e.row.nombre||'');
    e.row._marca = m;
    return m;
  }
  function pasaGen(e){ if(fGen==='todos') return true; return _eGen(e)===fGen; }
  function pasaMarca(e){ if(!fMarca) return true; return _eMarca(e)===fMarca; }

  // MEJORA 2026-06: contar el stock DENTRO de la vista activa, así el número del botón
  // coincide con lo que realmente se muestra (antes contaba todo el catálogo e inducía a error).
  // Conteos de stock CRUZADOS con la categoría activa (así el número del chip = lo que realmente se muestra)
  var _catVista = enriched.filter(function(e){ return e.esCatalogo && pasaVista(e) && pasaFiltroCat(e); });
  var stkCounts = {
    todos: _catVista.length,
    sin:   _catVista.filter(function(e){return (e.matchCat.stock_actual||0)===0;}).length,
    bajo:  _catVista.filter(function(e){var s=e.matchCat.stock_actual||0;return s>0 && s<=3;}).length,
    con:   _catVista.filter(function(e){return (e.matchCat.stock_actual||0)>3;}).length
  };
  // Categorías: los chips siempre aparecen (catList de TODAS), pero el conteo refleja el filtro de stock activo.
  var catCounts={}, _catAllSet={};
  enriched.forEach(function(e){
    if(e.esCatalogo && e.matchCat){
      var c=_bcCatNorm(e.matchCat.cat)||'—'; _catAllSet[c]=1;
      if(pasaVista(e) && pasaFiltroStock(e)) catCounts[c]=(catCounts[c]||0)+1;
    }
  });
  var catList=Object.keys(_catAllSet).sort(function(a,b){ if(a===b)return 0; if(a==='S')return -1; if(b==='S')return 1; var na=parseInt(a),nb=parseInt(b); if(!isNaN(na)&&!isNaN(nb))return na-nb; return a<b?-1:1; });

  // Búsqueda COMPUESTA por palabras (ignora tildes/mayúsc/orden). Busca en el nombre del catálogo
  // y en el de TODOS los proveedores de la fila. Cuando buscás, IGNORA vista/stock/categoría → encuentra en TODO.
  var qSearch = bcNorm(window.bcSearchComp||'');
  var qWords = qSearch.split(' ').filter(function(w){return w.length>=1;});
  function pasaSearch(e){
    if(!qWords.length) return true;
    var hay = bcNorm(e.row.nombre||'');
    if(e.matchCat) hay += ' ' + bcNorm((e.matchCat.empresa||'') + ' ' + (e.matchCat.nombre||''));
    // 🛠️ 2026-08 AUDITORÍA: las columnas por proveedor viven en e.row[k], no en e[k]
    (e.provsConProd||[]).forEach(function(k){ if(e.row[k]) hay += ' ' + bcNorm(e.row[k].nombre||e.row[k].norm||''); });
    return qWords.every(function(w){ return hay.indexOf(w) >= 0; });
  }
  var genCounts=null, marcaCounts=null;
  if(qWords.length){
    enCatalogo       = enCatalogo.filter(pasaSearch);
    comparablesNoCat = comparablesNoCat.filter(pasaSearch);
    unicos           = unicos.filter(pasaSearch);
  } else {
    enCatalogo       = enCatalogo.filter(pasaFiltroStock).filter(pasaFiltroCat).filter(pasaVista);
    // 🛠️ 2026-08 AUDITORÍA: con una CATEGORÍA elegida, comparables/únicos también se ocultan
    // (no tienen categoría de catálogo) — antes el chip decía "23" y se mostraban cientos.
    comparablesNoCat = comparablesNoCat.filter(pasaVista).filter(function(e){return fStock==='todos' && fCat==='todas';});
    unicos           = unicos.filter(pasaVista).filter(function(e){return fStock==='todos' && fCat==='todas';});
    // 🆕 2026-08: contadores de género/marca cruzados con los demás filtros, y aplicación
    var _inter = enCatalogo.concat(comparablesNoCat).concat(unicos);
    genCounts={todos:0,fem:0,mas:0,U:0};
    _inter.filter(pasaMarca).forEach(function(e){ genCounts.todos++; var g=_eGen(e); if(genCounts[g]!==undefined) genCounts[g]++; });
    marcaCounts={};
    _inter.filter(pasaGen).forEach(function(e){ var m=_eMarca(e); if(m) marcaCounts[m]=(marcaCounts[m]||0)+1; });
    // 🛠️ 2026-08 AUDITORÍA: el conteo de la opción "Todas" del select de Marca iba con la
    // marca YA filtrada ("Todas (40)" cuando sin filtro había 1200)
    genCounts.sinMarca=_inter.filter(pasaGen).length;
    enCatalogo       = enCatalogo.filter(pasaGen).filter(pasaMarca);
    comparablesNoCat = comparablesNoCat.filter(pasaGen).filter(pasaMarca);
    unicos           = unicos.filter(pasaGen).filter(pasaMarca);
  }

  // ═══ PASO 5: construir HTML ═══
  var html = '';

  // Header con filtros
  html += '<div style="background:var(--sur2);border:1px solid var(--bd);border-radius:8px;padding:.7rem;margin-bottom:.7rem">';

  // Búsqueda
  html += '<div style="display:flex;gap:.4rem;align-items:center;margin-bottom:.5rem;flex-wrap:wrap">';
  html += '<div class="sbox" style="flex:1;min-width:160px"><span class="sbi">🔍</span>';
  html += '<input id="bcCompSearch" type="text" placeholder="Buscar producto..." value="'+_esc(window.bcSearchComp||'')+'" autocomplete="off" '+
    'oninput="window.bcSearchComp=this.value;clearTimeout(window._bcSearchCompDebounce);window._bcSearchCompDebounce=setTimeout(function(){window._bcCompSearchOnly=true;bcRenderComparativa();},220)" style="width:100%">';
  html += '</div>';
  html += '<button onclick="bcRecargarCatalogo()" title="Recargar catálogo desde la BD" style="background:rgba(100,116,139,.15);border:1px solid var(--bd);color:var(--tx2);border-radius:5px;padding:.3rem .55rem;cursor:pointer;font-size:.7rem;font-weight:600;white-space:nowrap">🔄 Recargar</button>';
  html += '</div>';

  // Filtros de vista (línea 1)
  html += '<div style="display:flex;gap:.3rem;flex-wrap:wrap;align-items:center;margin-bottom:.4rem">';
  html += '<span style="font-size:.62rem;color:var(--tx3);font-weight:700;text-transform:uppercase;letter-spacing:.04em;margin-right:.3rem">Vista:</span>';
  var vistas = [
    {v:'todas',        lbl:'📋 Todas',                   cnt:stats.total,       col:'var(--acc)'},
    {v:'catalogo',     lbl:'📚 En catálogo',             cnt:stats.enCat,       col:'#22c55e'},
    {v:'comparables',  lbl:'🆕 No en catálogo (compar.)',cnt:stats.cmpNoCat,    col:'#a855f7'},
    {v:'unicos',       lbl:'⚪ Únicos (1 prov)',          cnt:stats.unicos,      col:'#94a3b8'},
    {v:'conDif',       lbl:'💸 Con diferencia (>5%)',    cnt:stats.conDif,      col:'#f59e0b'},
    {v:'mejorPrecio',  lbl:'💰 Mejor que tu costo',      cnt:stats.mejorPrecio, col:'#22d3ee'},
    {v:'sinMatch',     lbl:'❌ Sin match catálogo',       cnt:stats.cmpNoCat+stats.unicos, col:'#ef4444'}
  ];
  vistas.forEach(function(o){
    if(o.cnt===0 && o.v !== 'todas') return;
    var act = vista === o.v;
    html += '<button onclick="bcSetVistaComp(\''+o.v+'\')" '+
      'style="background:'+(act?o.col:'transparent')+';color:'+(act?'#000':o.col)+';'+
      'border:1px solid '+o.col+';border-radius:5px;padding:.22rem .5rem;cursor:pointer;'+
      'font-size:.68rem;font-weight:'+(act?'700':'500')+'">'+o.lbl+' <span style="opacity:.7">('+o.cnt+')</span></button>';
  });
  html += '</div>';

  // Filtros de stock (línea 2) - solo si vista incluye items en catálogo
  if(vista==='todas' || vista==='catalogo' || vista==='mejorPrecio'){
    html += '<div style="display:flex;gap:.3rem;flex-wrap:wrap;align-items:center">';
    html += '<span style="font-size:.62rem;color:var(--tx3);font-weight:700;text-transform:uppercase;letter-spacing:.04em;margin-right:.3rem">Stock:</span>';
    var stocks = [
      {v:'todos', lbl:'📦 Todos',         cnt:stkCounts.todos},
      {v:'sin',   lbl:'⚠️ Sin stock',     cnt:stkCounts.sin},
      {v:'bajo',  lbl:'🔻 Bajo (1-3)',    cnt:stkCounts.bajo},
      {v:'con',   lbl:'✅ Con stock (>3)', cnt:stkCounts.con}
    ];
    stocks.forEach(function(o){
      var act = fStock === o.v;
      html += '<button onclick="window._bcCmpFiltroStock=\''+o.v+'\';bcRenderComparativa()" '+
        'style="background:'+(act?'var(--acc)':'transparent')+';color:'+(act?'#000':'var(--tx)')+';'+
        'border:1px solid '+(act?'var(--acc)':'var(--bd)')+';border-radius:5px;padding:.22rem .5rem;cursor:pointer;'+
        'font-size:.68rem;font-weight:'+(act?'700':'500')+'">'+o.lbl+' ('+o.cnt+')</button>';
    });
    html += '</div>';
  }

  // Filtros de categoría (S/1/2...) - solo si hay items en catálogo
  if((vista==='todas' || vista==='catalogo' || vista==='mejorPrecio') && catList.length){
    var _totCat=catList.reduce(function(s,k){return s+(catCounts[k]||0);},0);
    html += '<div style="display:flex;gap:.3rem;flex-wrap:wrap;align-items:center;margin-top:.4rem">';
    html += '<span style="font-size:.62rem;color:var(--tx3);font-weight:700;text-transform:uppercase;letter-spacing:.04em;margin-right:.3rem">Categoría:</span>';
    var _catOpts=[{v:'todas',lbl:'Todas',cnt:_totCat}].concat(catList.map(function(c){return {v:c,lbl:c,cnt:(catCounts[c]||0)};}));
    _catOpts.forEach(function(o){
      var act = fCat === o.v;
      html += '<button onclick="window._bcCmpFiltroCat=\''+o.v+'\';bcRenderComparativa()" '+
        'style="background:'+(act?'var(--acc)':'transparent')+';color:'+(act?'#000':'var(--tx)')+';'+
        'border:1px solid '+(act?'var(--acc)':'var(--bd)')+';border-radius:5px;padding:.22rem .5rem;cursor:pointer;'+
        'font-size:.68rem;font-weight:'+(act?'700':'500')+'">'+_esc(o.lbl)+' ('+o.cnt+')</button>';
    });
    html += '</div>';
  }

  // 🆕 2026-08: Género + Marca (línea 4) — aplican a TODAS las filas (macheadas o no)
  if(genCounts){
    html += '<div style="display:flex;gap:.3rem;flex-wrap:wrap;align-items:center;margin-top:.4rem">';
    html += '<span style="font-size:.62rem;color:var(--tx3);font-weight:700;text-transform:uppercase;letter-spacing:.04em;margin-right:.3rem">Género:</span>';
    var _genOpts=[
      {v:'todos',lbl:'Todos',cnt:genCounts.todos,col:'var(--acc)'},
      {v:'fem',lbl:'♀ Fem',cnt:genCounts.fem,col:'#f472b6'},
      {v:'mas',lbl:'♂ Masc',cnt:genCounts.mas,col:'#60a5fa'},
      {v:'U',lbl:'⚧ Unisex',cnt:genCounts.U,col:'#a78bfa'}
    ];
    _genOpts.forEach(function(o){
      var act = fGen === o.v;
      html += '<button onclick="window._bcCmpFiltroGen=\''+o.v+'\';bcRenderComparativa()" '+
        'style="background:'+(act?o.col:'transparent')+';color:'+(act?'#000':o.col)+';'+
        'border:1px solid '+(act?o.col:'var(--bd)')+';border-radius:5px;padding:.22rem .5rem;cursor:pointer;'+
        'font-size:.68rem;font-weight:'+(act?'700':'500')+'">'+o.lbl+' ('+o.cnt+')</button>';
    });
    var _mList=Object.keys(marcaCounts||{}).sort(function(a,b){ return (marcaCounts[b]-marcaCounts[a]) || (a<b?-1:1); });
    if(fMarca && _mList.indexOf(fMarca)<0) _mList.unshift(fMarca);
    html += '<span style="font-size:.62rem;color:var(--tx3);font-weight:700;text-transform:uppercase;letter-spacing:.04em;margin-left:.4rem">Marca:</span>';
    html += '<select onchange="window._bcCmpFiltroMarca=this.value;bcRenderComparativa()" style="padding:.22rem .4rem;background:var(--sur2);border:1px solid '+(fMarca?'var(--acc)':'var(--bd)')+';border-radius:5px;color:'+(fMarca?'var(--acc)':'var(--tx)')+';font-size:.68rem;max-width:190px">';
    html += '<option value="">Todas ('+(genCounts.sinMarca!=null?genCounts.sinMarca:genCounts.todos)+')</option>';
    _mList.forEach(function(m){ html += '<option value="'+_esc(m)+'"'+(fMarca===m?' selected':'')+'>'+_esc(m)+' ('+(marcaCounts[m]||0)+')</option>'; });
    html += '</select>';
    if(fGen!=='todos'||fMarca){
      html += '<button onclick="window._bcCmpFiltroGen=\'todos\';window._bcCmpFiltroMarca=\'\';bcRenderComparativa()" style="background:transparent;border:1px solid var(--bd);border-radius:5px;color:var(--tx3);padding:.22rem .5rem;cursor:pointer;font-size:.66rem">✕ limpiar</button>';
    }
    html += '</div>';
  }

  html += '</div>';

  // Aplicar búsqueda al render
  // Búsqueda COMPUESTA: normaliza (ignora tildes/mayúsc/orden) y exige que TODAS las palabras
  // escritas aparezcan en el nombre del proveedor o del catálogo. Encuentra aunque cambie el orden.
  // ═══ Renderizar las 3 secciones ═══

  // Función helper para renderizar una tabla de items
  function renderSeccion(titulo, ic, color, items, sectionId, descripcion){
    if(!items.length) return '';
    var expanded = window._bcCmpExpandidas[sectionId] !== false; // default expandido
    var h = '';

    h += '<div style="background:var(--sur2);border:1px solid '+color+';border-radius:8px;margin-bottom:.7rem;overflow:hidden">';
    // Header
    h += '<div onclick="window._bcCmpExpandidas[\''+sectionId+'\']='+!expanded+';bcRenderComparativa()" '+
      'style="display:flex;justify-content:space-between;align-items:center;padding:.6rem .8rem;background:'+color+'22;border-bottom:'+(expanded?'1px solid '+color:'none')+';cursor:pointer">';
    h += '<div>';
    h += '<div style="font-size:.85rem;font-weight:700;color:'+color+'">'+ic+' '+titulo+' <span style="background:'+color+'44;padding:.1rem .4rem;border-radius:10px;font-size:.65rem;margin-left:.3rem">'+items.length+'</span></div>';
    if(descripcion){
      h += '<div style="font-size:.65rem;color:var(--tx3);margin-top:.15rem">'+descripcion+'</div>';
    }
    h += '</div>';
    h += '<span style="font-size:1.2rem;color:'+color+';user-select:none">'+(expanded?'▼':'▶')+'</span>';
    h += '</div>';

    if(!expanded){
      h += '</' + 'div>'; // close outer (split to avoid static count confusion)
      return h;
    }

    // Tabla
    h += '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:.7rem;min-width:600px">';
    h += '<thead><tr style="border-bottom:1px solid var(--bd);color:var(--tx3);font-size:.6rem;text-transform:uppercase">';
    h += '<th style="padding:.35rem .5rem;text-align:left;min-width:200px">Producto</th>';
    h += '<th style="padding:.35rem .5rem;text-align:center;min-width:65px">Match</th>';
    h += '<th style="padding:.35rem .5rem;text-align:center;min-width:60px">Stock</th>';
    keys.forEach(function(k){
      h += '<th style="padding:.35rem .5rem;text-align:center;white-space:nowrap;border-left:1px solid var(--bd)" colspan="2"><span style="color:var(--acc);font-weight:700">'+_esc(k)+'</span></th>';
    });
    h += '<th style="padding:.35rem .5rem;text-align:center;min-width:50px">Mejor</th>';
    h += '</tr></thead><tbody>';

    items.slice(0, 200).forEach(function(e, idx){
      var r = e.row;
      var rowBg = idx%2===1 ? 'var(--sur3)' : 'transparent';

      h += '<tr class="row-hl" data-bcnorm="'+bcNorm(r.nombre||'')+'" style="border-bottom:1px solid var(--bd);background:'+rowBg+'">';

      // Producto
      h += '<td style="padding:.35rem .5rem;max-width:280px">';
      h += '<div style="font-weight:500;color:var(--tx);font-size:.73rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="'+_esc(r.nombre)+'">'+_esc(bcTitleCase(r.nombre))+'</div>';
      // Si está en catálogo, mostrar nombre catálogo
      if(e.matchCat){
        h += '<div style="font-size:.6rem;color:var(--tx3);margin-top:.1rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">↔ '+_genCatTag(e.matchCat)+_esc(e.matchCat.empresa||'')+' '+_esc(_prodMl(e.matchCat))+'</div>';
      }
      // Lupita
      h += '<button onclick="bcAbrirMatchModal(\''+e.mk.replace(/\'/g,"")+'\','+(e.matchCat?e.matchCat.id:'null')+',\''+(r.nombre||'').replace(/\'/g,"\\'")+'\')" '+
        'title="Reasignar match" '+
        'style="background:none;border:1px solid var(--bd);border-radius:3px;cursor:pointer;color:var(--tx3);font-size:.55rem;padding:.05rem .3rem;margin-top:.15rem">🔍 Reasignar</button>';
      h += '</td>';

      // Match %
      h += '<td style="padding:.35rem .5rem;text-align:center;white-space:nowrap">';
      if(e.matchCat){
        // 🆕 2026-05-26: escala con HÍBRIDO C — incluye matches 55-74% del fallback de palabras
        //   100%  = verde brillante (idénticos)
        //   90+   = verde lima (muy alto)
        //   80+   = ámbar (medio-alto)
        //   75-79 = naranja (borderline)
        //   55-74 = rojo suave (fallback por palabras — ⚠️ revisar)
        var mCol = e.matchPct >= 100 ? '#22c55e'
                 : e.matchPct >= 90  ? '#84cc16'
                 : e.matchPct >= 80  ? '#f59e0b'
                 : e.matchPct >= 75  ? '#fb923c'
                 : '#f87171'; // 55-74 rojo suave
        var mIc = e.manualPid ? '✏️' : (e.matchPct < 75 ? '🔍' : (e.matchPct < 80 ? '⚠️' : '✅'));
        var tip = e.manualPid ? 'Match manual'
                : e.matchPct < 75 ? 'Match estimado por palabras — REVISÁ que sea el correcto'
                : e.matchPct < 80 ? 'Match débil — revisá si es correcto'
                : 'Match automático';
        h += '<div style="font-weight:700;color:'+mCol+';font-size:.78rem" title="'+tip+'">'+mIc+' '+e.matchPct+'%</div>';
      } else {
        h += '<span style="color:var(--tx3);font-size:.7rem" title="Sin match en catálogo">—</span>';
      }
      h += '</td>';

      // Stock catálogo
      h += '<td style="padding:.35rem .5rem;text-align:center;white-space:nowrap">';
      if(e.matchCat){
        var st = e.matchCat.stock_actual||0;
        var vj = e.matchCat.en_viaje||0;
        var stCol = st===0?'#ef4444':st<=3?'#fbbf24':'#22c55e';
        h += '<div style="font-weight:700;color:'+stCol+';font-size:.9rem">'+st+'</div>';
        if(vj>0) h += '<div style="font-size:.55rem;color:var(--acc)">✈️'+vj+'</div>';
        var vd = e.matchCat.vendido_david||0;
        if(vd>0) h += '<div style="font-size:.55rem;color:var(--tx3)">v:'+vd+'</div>';
      } else {
        h += '<span style="color:var(--bd)">—</span>';
      }
      h += '</td>';

      // Precios por proveedor + input pedir
      var realRi = r._ri!==undefined ? r._ri : (r._ri = rows.indexOf(r)); // 🛠️ memoizado (era O(n²) por render)
      keys.forEach(function(k){
        var pd = r[k];
        var isMin = pd && pd.precio === e.minPrecio && e.numProvs > 1;
        var isMax = pd && pd.precio === e.maxPrecio && e.numProvs > 1 && e.maxPrecio !== e.minPrecio;
        // 🆕 2026-08: clave unificada 'l'+idx (la 'c'+renglón queda solo como legado de borradores viejos)
        // 🛠️ AUDITORÍA: la legacy solo se usa si es el MISMO producto (los renglones cambian de orden)
        var inOrdIt = null;
        if(pd && bcPedidos[k] && bcPedidos[k].items){
          inOrdIt = bcPedidos[k].items['l'+pd.idx] || null;
          if(!inOrdIt){
            var _lg=bcPedidos[k].items['c'+realRi];
            if(_lg && bcNorm(_lg.nombre||'')===bcNorm(pd.nombre||'')) inOrdIt=_lg;
          }
        }
        var qty = inOrdIt ? inOrdIt.qty : 0;

        // Celda del proveedor: NOMBRE como figura en SU lista + precio + confianza + acciones
        var _compKey = bcNorm(r.nombre);
        var _ck = _compKey.replace(/'/g,"");
        // 🛠️ 2026-08 AUDITORÍA: escapar (no borrar) — un proveedor con apóstrofe guardaba una
        // clave distinta a la que después busca bcGetMatches y el macheo manual no aplicaba
        var _pk = k.replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/"/g,'&quot;');
        h += '<td style="padding:.4rem;vertical-align:top;'+(isMin?'background:rgba(34,197,94,.10);':'')+'">';
        if(pd){
          var scorePct = Math.round((pd.score||0)*100);
          var scCol = scorePct>=95?'#22c55e':scorePct>=80?'#84cc16':scorePct>=70?'#f59e0b':'#f87171';
          var esBase = (k===r.baseKey);
          h += '<div style="font-size:.6rem;color:var(--tx2);line-height:1.18;max-width:170px;white-space:normal;word-break:break-word" title="'+_esc(pd.nombre||'')+'">'+_esc(bcTitleCase(pd.nombre||''))+'</div>';
          h += '<div style="text-align:right;font-weight:700;white-space:nowrap;margin-top:.15rem;font-size:.82rem;color:'+(isMin?'#22c55e':isMax?'#ef4444':'var(--tx)')+'">'+(isMin?'🏆 ':'')+'u$d '+pd.precio.toFixed(2)+'</div>';
          if(!esBase){
            h += '<div style="display:flex;justify-content:flex-end;align-items:center;gap:.4rem;margin-top:.22rem">'+
              '<span style="font-size:.56rem;color:'+(pd.manual?'#22c55e':scCol)+'" title="'+(pd.manual?'Equiparado a mano':'Confianza del match automático')+'">'+(pd.manual?'✓ a mano':(scorePct>=95?'✅':scorePct>=70?'⚠️':'🔍')+' '+scorePct+'%')+'</span>'+
              '<span onclick="bcAbrirCrossPicker(\'comp\',\''+_ck+'\',\''+_pk+'\')" title="Buscar y elegir el producto correcto en '+_esc(k)+'" style="cursor:pointer;font-size:.72rem;opacity:.85">🔍</span>'+
              '<span onclick="bcRechazarCrossProv(\''+_ck+'\',\''+_pk+'\')" title="Este proveedor NO tiene este producto" style="cursor:pointer;color:#f87171;font-size:.66rem;font-weight:700">✕</span>'+
            '</div>';
          }
        } else {
          var _rej = (window._bcManualMatches||{})[_compKey+'@@'+k] === -1;
          h += '<div style="text-align:center;color:var(--tx3);font-size:.72rem">'+(_rej?'∅ descartado':'—')+'</div>';
          if(k!==r.baseKey){
            h += '<div style="text-align:center;margin-top:.18rem;display:flex;justify-content:center;gap:.45rem">'+
              '<span onclick="bcAbrirCrossPicker(\'comp\',\''+_ck+'\',\''+_pk+'\')" title="Buscar y equiparar un producto de '+_esc(k)+'" style="cursor:pointer;font-size:.62rem;color:var(--acc);text-decoration:underline">🔍 elegir</span>'+
              (_rej?'<span onclick="bcRechazarCrossProv(\''+_ck+'\',\''+_pk+'\')" title="Volver a búsqueda automática" style="cursor:pointer;font-size:.62rem;color:var(--tx3)">↺ auto</span>':'')+
            '</div>';
          }
        }
        h += '</td>';

        // Input cantidad
        h += '<td style="padding:.35rem .25rem;text-align:center">';
        if(pd){
          h += '<input type="number" min="0" max="99" value="'+qty+'" '+
            'onchange="bcToggleComp(\''+k.replace(/\'/g,"")+'\','+realRi+',this.value,\''+(pd.nombre||'').replace(/[\'"]/g,'')+'\','+pd.precio+','+pd.idx+')" '+
            'style="width:42px;text-align:center;background:'+(qty>0?'rgba(34,197,94,.15)':'var(--sur)')+';'+
            'border:1px solid '+(qty>0?'#22c55e':'var(--bd)')+';border-radius:4px;'+
            'color:'+(qty>0?'#22c55e':'var(--tx)')+';font-size:.7rem;padding:.15rem;font-weight:'+(qty>0?'700':'400')+'">';
        }
        h += '</td>';
      });

      // Mejor (diferencia %)
      h += '<td style="padding:.35rem .5rem;text-align:center;white-space:nowrap">';
      if(e.numProvs >= 2 && e.difPct >= 1){
        var difCol = e.difPct >= 10 ? '#22c55e' : e.difPct >= 5 ? '#84cc16' : 'var(--tx3)';
        // Encontrar el proveedor más barato
        var minProv = e.provsConProd.find(function(k){return r[k] && r[k].precio === e.minPrecio;});
        h += '<div style="font-weight:700;color:'+difCol+';font-size:.72rem">-'+e.difPct.toFixed(0)+'%</div>';
        if(minProv) h += '<div style="font-size:.55rem;color:var(--tx3)">'+_esc(minProv)+'</div>';
      } else if(e.numProvs === 1){
        h += '<span style="font-size:.6rem;color:var(--tx3);font-style:italic">único</span>';
      }
      h += '</td>';

      h += '</tr>';
    });

    if(items.length > 200){
      h += '<tr><td colspan="'+(4+keys.length*2)+'" style="padding:.5rem;text-align:center;color:var(--tx3);font-size:.7rem">Mostrando 200 de '+items.length+'. Refiná filtros.</td></tr>';
    }

    h += '</tbody></table></div>';
    h += '</div>';
    return h;
  }

  // MEJORA 2026-06: separar el cuerpo del header para NO recrear el buscador al filtrar
  // (replica el patrón de la lista; preserva foco y teclado en el celular)
  var _headerHtml = html;
  html = '';

  // SECCIÓN 1: En catálogo
  // Ordenar enCatalogo por urgencia: sin stock primero, luego stock bajo, luego con dif precio
  // 🛠️ 2026-08 AUDITORÍA: este sort corría DESPUÉS de renderizar la sección (código muerto):
  // el cap de 200 filas recortaba en el orden crudo y los sin-stock quedaban sepultados.
  enCatalogo.sort(function(a,b){
    var stA = a.matchCat ? (a.matchCat.stock_actual||0) : 999;
    var stB = b.matchCat ? (b.matchCat.stock_actual||0) : 999;
    if(stA !== stB) return stA - stB; // menor stock primero
    return b.difPct - a.difPct; // luego mayor diferencia
  });

  html += renderSeccion(
    'En tu catálogo',
    '📚', '#22c55e',
    enCatalogo,
    'enCat',
    'Productos del proveedor que tenés matcheados con tu catálogo · ordenados por urgencia'
  );

  // SECCIÓN 2: Comparables sin catálogo
  html += renderSeccion(
    'No están en tu catálogo (comparables)',
    '🆕', '#a855f7',
    comparablesNoCat,
    'cmpNoCat',
    'Productos que aparecen en 2+ proveedores pero NO están en tu catálogo · oportunidad de evaluar incorporación'
  );

  // SECCIÓN 3: Únicos
  html += renderSeccion(
    'Solo en un proveedor',
    '⚪', '#94a3b8',
    unicos,
    'unicos',
    'Productos que solo tiene UNO de los proveedores · no se pueden comparar precios'
  );

  // Si nada se muestra
  if(!enCatalogo.length && !comparablesNoCat.length && !unicos.length){
    html += '<div class="empty" style="padding:1.5rem;text-align:center">';
    html += '<div style="font-size:.85rem;color:var(--tx2)">No hay productos que coincidan con los filtros</div>';
    html += '<div style="font-size:.7rem;color:var(--tx3);margin-top:.4rem">Probá relajar filtros o limpiar la búsqueda</div>';
    html += '</div>';
  }

  // Footer stats
  // 🛠️ 2026-08 AUDITORÍA: el footer contaba lo filtrado, no lo RENDERIZADO (cap 200 por sección)
  var totalShown = Math.min(enCatalogo.length,200) + Math.min(comparablesNoCat.length,200) + Math.min(unicos.length,200);
  html += '<div style="margin-top:.5rem;padding:.5rem .7rem;background:var(--sur2);border:1px solid var(--bd);border-radius:6px;font-size:.65rem;color:var(--tx3);text-align:center">';
  html += 'Mostrando <b style="color:var(--tx)">'+totalShown+'</b> productos · ';
  html += 'En catálogo: <b style="color:#22c55e">'+stats.enCat+'</b> · ';
  html += 'Comparables nuevos: <b style="color:#a855f7">'+stats.cmpNoCat+'</b> · ';
  html += 'Únicos: <b style="color:#94a3b8">'+stats.unicos+'</b>';
  html += '</div>';

  var _bodyHtml = html;
  var _existingBody = document.getElementById('bcCompBody');
  // 🆕 2026-08: conservar el scroll al re-renderizar (machear/desmachear ya no te manda arriba)
  var _sEl = document.scrollingElement || document.documentElement;
  var _sy = _sEl ? _sEl.scrollTop : 0;
  if(_existingBody && window._bcCompSearchOnly){
    // Solo búsqueda: actualizar el cuerpo, dejar el buscador intacto (no se pierde foco)
    _existingBody.innerHTML = _bodyHtml;
  } else {
    wrap.innerHTML = _headerHtml + '<div id="bcCompBody">' + _bodyHtml + '</div>';
  }
  if(_sEl && _sy) _sEl.scrollTop = _sy;
  window._bcCompSearchOnly = false;
}


// ── LISTA COMPLETA CON BÚSQUEDA ──────────────────────────────────
// TANDA 3 (2026-07): marcar un producto del proveedor como NUEVO (se creará al generar)
// Reusa la semántica bcManualMatches[key]=-1 ("no equiparar con el catálogo") y persiste.
function bcListaMarcarNuevo(mk, nombre){
  if(!mk) return;
  window._bcManualMatches=window._bcManualMatches||bcManualMatches||{};
  bcManualMatches[mk]=-1;
  window._bcManualMatches=bcManualMatches;
  // 🛠️ 2026-08 AUDITORÍA: invalidar SOLO esta clave (antes tiraba TODAS las cachés y
  // re-macheaba miles de ítems por marcar UN producto)
  try{ if(window._bcFindCache) delete window._bcFindCache[mk]; if(window._bcFindScoreCache) delete window._bcFindScoreCache[mk]; }catch(e){}
  bcMatchCache=null;
  _bcPersistMatches();
  if(typeof toast==='function')toast('Marcado como producto NUEVO — se creará al generar el pedido','tok');
  if(typeof bcRenderListaCompleta==='function')bcRenderListaCompleta(nombre);
}
function bcListaQuitarNuevo(mk, nombre){
  if(!mk) return;
  delete bcManualMatches[mk]; _bcMatchOlvidar(mk);
  window._bcManualMatches=bcManualMatches;
  // 🛠️ 2026-08 AUDITORÍA: invalidar SOLO esta clave (ver bcListaMarcarNuevo)
  try{ if(window._bcFindCache) delete window._bcFindCache[mk]; if(window._bcFindScoreCache) delete window._bcFindScoreCache[mk]; }catch(e){}
  bcMatchCache=null;
  _bcPersistMatches();
  if(typeof toast==='function')toast('Volvió a la equiparación automática','tok');
  if(typeof bcRenderListaCompleta==='function')bcRenderListaCompleta(nombre);
}
function bcRenderListaCompleta(nombre){
  // Safe accessors — guard against uninitialized state vars
  if(typeof bcSearchLista==='undefined') window.bcSearchLista={};
  if(typeof bcBrandLista==='undefined') window.bcBrandLista={};
  if(typeof bcFiltroNuestras==='undefined') window.bcFiltroNuestras={};

  var wrap=document.getElementById('bcListaContent');
  if(!wrap) return;
  var items=bcProveedores[nombre]||[];
  var ped=bcPedidos[nombre]||{items:{}};
  var search=(bcSearchLista[nombre]||'').toLowerCase();
  var brandF=bcBrandLista[nombre]||'';
  var soloNuestras=bcFiltroNuestras[nombre]||false;
  var brands=bcGetBrandsFor(nombre);
  var catalogBrands=bcGetCatalogBrands()||[];

  // 2026-12-23: la búsqueda va por PALABRAS (en cualquier orden) sobre nombre + marca + código + el producto equiparado
  // (antes buscaba la frase entera solo en el nombre: "lattafa" no encontraba nada en las listas con la marca aparte)
  var _qw=search?norm(search).split(/\s+/).filter(Boolean):[];
  items.forEach(function(_x,_i){ if(_x) _x._idx=_i; });
  var filtered=items.filter(function(it){
    if(_qw.length){
      var _m=bcFindInProds(it);
      var _hay=norm((it.nombre_proveedor||'')+' '+(it.marca||'')+' '+(it.codigo||'')+' '+(_m?((_m.empresa||'')+' '+(_m.nombre||'')):''));
      for(var _i=0;_i<_qw.length;_i++){ if(_hay.indexOf(_qw[_i])<0) return false; }
    }
    if(brandF&&bcGetBrand(it).toUpperCase()!==brandF) return false;
    if(soloNuestras&&catalogBrands.length>0){
      if(catalogBrands.indexOf(bcGetBrand(it).toUpperCase())<0) return false;
    }
    return true;
  });

  var nuestrasCount=catalogBrands.length>0?items.filter(function(it){
    return catalogBrands.indexOf(bcGetBrand(it).toUpperCase())>=0;
  }).length:0;

  // MEJORA 2026-06: contar equiparados (sobre toda la lista) + filtro "solo sin equiparar"
  var _matchedAll=0;
  items.forEach(function(it){ if(bcFindInProds(it)) _matchedAll++; });
  var soloSinMatch = !!window._bcSoloSinMatch;
  if(soloSinMatch){
    filtered = filtered.filter(function(it){ return !bcFindInProds(it); });
  }
  // 🆕 2026-08: filtros de STOCK EN CATÁLOGO y GÉNERO (chips)
  var fStockL=window._bcListaStockF||'';
  var fGenL=window._bcListaGenF||'';
  function _itStockOk(it,f){
    if(!f) return true;
    var m=bcFindInProds(it);
    if(f==='nocat') return !m;
    if(!m) return false;
    var s=m.stock_actual||0;
    if(f==='sin') return s===0;
    if(f==='bajo') return s>=1&&s<=3;
    if(f==='con') return s>3;
    if(f==='viaje') return (m.en_viaje||0)>0;
    return true;
  }
  function _itGen(it){
    var m=bcFindInProds(it);
    var g=m?_bcGenDeProd(m):'';
    if(!g) g=_bcGenItem(it);   // 2026-12-23: también el género que trae la lista aparte (MEGA: "PERFUME MAS / FEM / UNI")
    return g;
  }
  // 🆕 2026-09-15: filtro por CATEGORÍA del catálogo (S / 1 / 2 / 3) del producto equiparado
  var fCatL=window._bcListaCatF||'';
  function _itCat(it){ var m=bcFindInProds(it); return m?String(m.cat||'').trim().toUpperCase():''; }
  function _itCatOk(it,f){ if(!f) return true; return _itCat(it)===f; }
  var _preFG=filtered;
  // 🔥 2026-09-16: filtro "solo ofertas" (precio en oferta del proveedor o precio bajo de ATACADO)
  var fOfL=window._bcListaOfF||'';
  function _itOfOk(it,v){ return !v || !!(it&&(it.oferta||it._precioBajo)); }
  filtered=filtered.filter(function(it){ return _itStockOk(it,fStockL) && (!fGenL || _itGen(it)===fGenL) && _itCatOk(it,fCatL) && _itOfOk(it,fOfL); });
  // 2026-12-23 (mejora): "Solo lo que pedí" — revisar el pedido de este proveedor sin salir de la lista (con subtotal)
  var fPedL=window._bcListaPedF||'';
  var _enPed=function(it){ var l=ped.items&&ped.items['l'+it._idx]; return !!(l&&l.qty>0); };
  var _pedLin=Object.values(ped.items||{}).filter(function(l){ return l&&l.qty>0; });
  var _pedU=_pedLin.reduce(function(a,l){ return a+l.qty; },0), _pedT=_pedLin.reduce(function(a,l){ return a+(+l.precio||0)*l.qty; },0);
  if(fPedL) filtered=filtered.filter(_enPed);
  // chips con contadores cruzados (cada grupo cuenta con el otro aplicado)
  var _nEsc=nombre.replace(/'/g,"\\'");
  function _lchip(varName,val,label,count,color){
    var act=(window[varName]||'')===val;
    return '<span onclick="window.'+varName+'=\''+val+'\';bcRenderListaCompleta(\''+_nEsc+'\')" style="cursor:pointer;padding:.2rem .5rem;border-radius:12px;font-size:.64rem;white-space:nowrap;border:1px solid '+(act?(color||'var(--acc)'):'var(--bd)')+';background:'+(act?(color||'var(--acc)')+'22':'var(--sur2)')+';color:'+(act?(color||'var(--acc)'):'var(--tx2)')+';font-weight:'+(act?'700':'400')+'">'+label+' <b>'+count+'</b></span>';
  }
  var _stCnt=function(v){ return _preFG.filter(function(it){ return _itStockOk(it,v) && (!fGenL || _itGen(it)===fGenL) && _itCatOk(it,fCatL) && _itOfOk(it,fOfL); }).length; };
  var _gnCnt=function(v){ return _preFG.filter(function(it){ return _itStockOk(it,fStockL) && (!v || _itGen(it)===v) && _itCatOk(it,fCatL) && _itOfOk(it,fOfL); }).length; };
  var _ctCnt=function(v){ return _preFG.filter(function(it){ return _itStockOk(it,fStockL) && (!fGenL || _itGen(it)===fGenL) && _itCatOk(it,v) && _itOfOk(it,fOfL); }).length; };
  var _ofCnt=function(v){ return _preFG.filter(function(it){ return _itStockOk(it,fStockL) && (!fGenL || _itGen(it)===fGenL) && _itCatOk(it,fCatL) && _itOfOk(it,v); }).length; };
  var chipsHtml='<span style="font-size:.6rem;color:var(--tx3)">Stock catálogo:</span>'+
    _lchip('_bcListaStockF','','Todos',_stCnt(''))+
    _lchip('_bcListaStockF','sin','🔴 Sin stock',_stCnt('sin'),'#ef4444')+
    _lchip('_bcListaStockF','bajo','🟡 Poco (1-3)',_stCnt('bajo'),'#f59e0b')+
    _lchip('_bcListaStockF','con','🟢 Con stock',_stCnt('con'),'#22c55e')+
    _lchip('_bcListaStockF','viaje','✈️ En viaje',_stCnt('viaje'),'#38bdf8')+
    _lchip('_bcListaStockF','nocat','⛔ No está en catálogo',_stCnt('nocat'),'#a855f7')+
    '<span style="font-size:.6rem;color:var(--tx3);margin-left:.35rem">Género:</span>'+
    _lchip('_bcListaGenF','','Todos',_gnCnt(''))+
    _lchip('_bcListaGenF','fem','♀ Fem',_gnCnt('fem'),'#f472b6')+
    _lchip('_bcListaGenF','mas','♂ Masc',_gnCnt('mas'),'#60a5fa')+
    _lchip('_bcListaGenF','U','U',_gnCnt('U'),'#a78bfa')+
    '<span style="font-size:.6rem;color:var(--tx3);margin-left:.35rem">Categoría:</span>'+
    _lchip('_bcListaCatF','','Todas',_ctCnt(''))+
    _lchip('_bcListaCatF','S','S',_ctCnt('S'),'#fbbf24')+
    _lchip('_bcListaCatF','1','1',_ctCnt('1'),'#22c55e')+
    _lchip('_bcListaCatF','2','2',_ctCnt('2'),'#38bdf8')+
    _lchip('_bcListaCatF','3','3',_ctCnt('3'),'#a78bfa')+
    _lchip('_bcListaCatF','N','N',_ctCnt('N'),'#f43f5e')+
    '<span style="font-size:.6rem;color:var(--tx3);margin-left:.5rem">Ofertas:</span>'+
    _lchip('_bcListaOfF','','Todas',_ofCnt(''))+
    _lchip('_bcListaOfF','si','🔥 Solo ofertas',_ofCnt('si'),'#f97316')+
    '<span style="font-size:.6rem;color:var(--tx3);margin-left:.5rem">Pedido:</span>'+
    _lchip('_bcListaPedF','','Todo',_preFG.length)+
    _lchip('_bcListaPedF','si','🛒 Solo lo que pedí · '+_pedU+' u · u$d '+_pedT.toFixed(2)+' ·',_pedLin.length,'#22c55e');
  // MEJORA 2026-06: duplicados dentro de la lista (mismo nombre normalizado repetido)
  var _nameCount={};
  items.forEach(function(it){ var _n=bcNorm(it.nombre_proveedor||''); if(_n) _nameCount[_n]=(_nameCount[_n]||0)+1; });
  var _dups=0; Object.keys(_nameCount).forEach(function(n){ if(_nameCount[n]>1) _dups++; });

  var searchVal=bcSearchLista[nombre]||'';
  var brandVal=bcBrandLista[nombre]||'';

  var brandOpts='<option value="">Todas las marcas</option>'+
    brands.map(function(b){
      var esNuestraB=catalogBrands.length>0&&catalogBrands.indexOf(b)>=0;
      var isNew=catalogBrands.length>0&&!esNuestraB;
      return '<option value="'+b+'"'+(brandVal===b?' selected':'')+'>'+
        (esNuestraB?'★ ':isNew?'🆕 ':'')+b+'</option>';
    }).join('');

  // 2026-12-21 (pedido de Ger): más formas de ordenar. Con varias listas sumadas (masc + fem + uni) el "orden original" las
  // muestra una detrás de la otra; A→Z, marca, ventas o relevancia las mezclan. La clave de cada renglón se calcula UNA vez.
  if(window._bcListaSort===undefined){ try{ window._bcListaSort=localStorage.getItem('belle_bc_lista_orden')||''; }catch(_eLS){ window._bcListaSort=''; } }
  var _sort=window._bcListaSort||'';
  var _necVentas=(_sort==='vendidos'||_sort==='relevancia');
  if(_necVentas && !window._bcVentasAgg && typeof _bcCargarVentasRepo==='function' && !window._bcVentasLoading){
    _bcCargarVentasRepo(function(){ if(document.getElementById('bcListaContent')) bcRenderListaCompleta(nombre); });
  }
  if(_sort){
    var _agg=window._bcVentasAgg||{};
    var _CATW={S:400,'1':300,'2':200,'3':100,N:0};
    var _GENW={fem:0,mas:1,U:2};
    var _nomK=function(it){ return norm(it.nombre_proveedor||'').replace(/^[^a-z0-9]+/,''); };
    var _k=filtered.map(function(it,pos){
      var m=bcFindInProds(it);
      var u90=(m&&_agg[m.id])?(_agg[m.id].u90||0):0;
      var o={it:it,pos:pos,m:m,nom:_nomK(it),u90:u90};
      if(_sort==='marca') o.marca=norm(bcGetBrand(it)||'zzz');
      if(_sort==='genero') o.gen=_GENW.hasOwnProperty(_itGen(it))?_GENW[_itGen(it)]:3;
      if(_sort==='relevancia'){
        var r=0;
        if(m){
          r+=1000 + Math.min(u90,60)*20 + (_CATW[String(m.cat||'').trim().toUpperCase()]||0);
          var st=m.stock_actual||0;
          if(u90>0 && st<=3) r+=300;            // se vende y queda poco: lo primero a mirar
          if(it.oferta||it._precioBajo) r+=100;
        } else if(catalogBrands.length>0 && catalogBrands.indexOf(bcGetBrand(it).toUpperCase())>=0){
          r+=200;                                // no lo tenemos, pero es una marca que trabajamos
        }
        o.rel=r;
      }
      return o;
    });
    var _az=function(a,b){ return a.nom<b.nom?-1:(a.nom>b.nom?1:a.pos-b.pos); };
    _k.sort(function(a,b){
      var ma=a.m, mb=b.m, d;
      if(_sort==='az') return _az(a,b);
      if(_sort==='za') return -_az(a,b);
      if(_sort==='marca'){ if(a.marca!==b.marca) return a.marca<b.marca?-1:1; return _az(a,b); }
      if(_sort==='genero'){ if(a.gen!==b.gen) return a.gen-b.gen; return _az(a,b); }
      if(_sort==='vendidos'){ d=b.u90-a.u90; if(d) return d; d=(mb?1:0)-(ma?1:0); if(d) return d; return _az(a,b); }
      if(_sort==='relevancia'){ d=b.rel-a.rel; if(d) return d; return _az(a,b); }
      if(_sort==='barato'){ d=(a.it.precio_usd||0)-(b.it.precio_usd||0); return d||_az(a,b); }
      if(_sort==='caro'){ d=(b.it.precio_usd||0)-(a.it.precio_usd||0); return d||_az(a,b); }
      if(_sort==='ahorro'){
        var aa=(ma&&ma.costo_ind)?(ma.costo_ind-(a.it.precio_usd||0)):-1e9;
        var bb=(mb&&mb.costo_ind)?(mb.costo_ind-(b.it.precio_usd||0)):-1e9;
        return (bb-aa)||_az(a,b);
      }
      if(_sort==='sinstock'){
        var sa=ma?(ma.stock_actual||0):9999, sb=mb?(mb.stock_actual||0):9999;
        return (sa-sb)||_az(a,b);
      }
      if(_sort==='sinmatch'){ return ((ma?1:0)-(mb?1:0))||_az(a,b); }
      return a.pos-b.pos;
    });
    filtered=_k.map(function(o){ return o.it; });
  }

  items.forEach(function(_x,_i){ _x._idx=_i; }); // 🛠️ 2026-08 AUDITORÍA: índice directo (items.indexOf por fila era O(n²) por tecla)
  var rows=filtered.map(function(it){
    var idx=it._idx;
    var inOrd=ped.items['l'+idx];
    var qty=inOrd?inOrd.qty:0;
    var match=bcFindInProds(it);
    var mk=_bcMK(it);
    var esNuevoMarcado=(typeof bcManualMatches!=='undefined'&&bcManualMatches[mk]===-1);
    var matchScore=match?Math.round(_bcScoreDe(it, match)*100):0;   // 2026-12-23: manual / lista propia = 100 %
    var stockN=match?(match.stock_actual||0):null;
    var viajeN=match?(match.en_viaje||0):0;
    var costoN=match?(match.costo_ind||0):0;
    var diff=costoN>0?(it.precio_usd-costoN):null;
    var diffCol=diff===null?'var(--tx3)':diff<-1?'var(--green)':diff<=0?'var(--yel)':'#f88';
    var stockProv=it.estoque!=null?it.estoque:null;
    var esNuestra=catalogBrands.length>0&&catalogBrands.indexOf(bcGetBrand(it).toUpperCase())>=0;
    return '<tr class="row-hl" style="border-bottom:1px solid var(--bd)'+(esNuestra?';background:rgba(196,150,90,.04)':'')+'">'+
      '<td style="padding:.3rem .4rem">'+
        '<div style="display:flex;align-items:flex-start;gap:.3rem">'+
          (esNuestra?'<span style="font-size:.6rem;color:var(--acc);flex-shrink:0">★</span>':'')+
          '<div style="font-size:.73rem;font-weight:500;color:var(--tx);line-height:1.25">'+bcTitleCase(it.nombre_proveedor)+'</div>'+
        '</div>'+
        (it.codigo?'<div style="font-size:.58rem;color:var(--tx3)">cod: '+it.codigo+'</div>':'')+
        '<div style="font-size:.6rem;color:var(--acc)">'+bcGetBrand(it)+'</div>'+
      '</td>'+
      '<td style="padding:.3rem .4rem;text-align:right;font-weight:700;color:var(--acc);white-space:nowrap">'+
        (it._propio
          ? '<span style="font-size:.58rem;color:var(--tx3)">u$d</span> <input type="number" step="0.01" min="0" class="bc-ppinp" data-ppid="'+it.producto_id+'" value="'+(Number(it.precio_usd)||0)+'" title="Precio propio: se guarda al cambiarlo" style="width:64px;padding:.15rem .3rem;background:var(--sur2);border:1px solid #7b61ff;border-radius:4px;color:var(--acc);font-weight:700;font-size:.72rem;text-align:right">'
          : 'u$d '+(+it.precio_usd||0).toFixed(2)+_bcPrecioBajoTag(nombre,it))+'</td>'+
      '<td style="padding:.3rem .4rem">'+
        (esNuevoMarcado?
          '<div style="font-size:.63rem;color:#a78bfa;font-weight:700;background:rgba(123,97,255,.12);padding:.15rem .4rem;border-radius:4px;display:inline-block">🆕 Producto NUEVO</div>'+
          '<div style="font-size:.54rem;color:var(--tx3);margin-top:.15rem">Se creará oculto al generar</div>'+
          '<div style="margin-top:.25rem"><button class="bc-desnuevo" data-mk="'+mk+'" style="background:none;border:1px solid var(--bd);border-radius:4px;color:var(--tx3);font-size:.58rem;cursor:pointer;padding:.12rem .4rem">↩ deshacer</button></div>'
        : match?
          (function(){
            // 🆕 2026-05-26: escala unificada con HÍBRIDO C (incluye 55-74 fallback)
            var scoreCol = matchScore>=90?'#22c55e'
                         : matchScore>=80?'#84cc16'
                         : matchScore>=75?'#fb923c'
                         : '#f87171';
            var scoreLbl = matchScore>=80?'✅' : matchScore>=75?'⚠️' : '🔍';
            var scoreTip = matchScore>=80 ? 'Match alto' :
                           matchScore>=75 ? 'Match borderline, revisá' :
                           'Match estimado por palabras — REVISÁ';
            return '<div style="font-size:.65rem;color:var(--tx);font-weight:500">'+_genCatTag(match)+_prodMl(match)+_bcChocaTag(it, match)+'</div>'+
              '<div style="font-size:.55rem;color:'+scoreCol+';font-weight:600;margin-top:.1rem" title="'+scoreTip+'">'+scoreLbl+' '+matchScore+'% match</div>'+
              '<div style="margin-top:.25rem;display:flex;gap:.25rem;flex-wrap:wrap">'+
                '<button class="bc-lupa" data-mk="'+mk+'" data-mi="'+match.id+'" data-mn="'+(it.nombre_proveedor||'').replace(/"/g,"&quot;")+'" style="background:none;border:1px solid var(--acc);border-radius:4px;color:var(--acc);font-size:.58rem;cursor:pointer;padding:.12rem .4rem">✏️ cambiar</button>'+
                '<button class="bc-nuevo" data-mk="'+mk+'" style="background:none;border:1px solid #7b61ff;border-radius:4px;color:#a78bfa;font-size:.58rem;cursor:pointer;padding:.12rem .4rem">🆕 es nuevo</button>'+
              '</div>';
          })()
        :
          '<div style="font-size:.62rem;color:#f97316;font-weight:600">Sin equiparar</div>'+
          '<div style="margin-top:.25rem;display:flex;gap:.25rem;flex-wrap:wrap">'+
            '<button class="bc-lupa" data-mk="'+mk+'" data-mi="null" data-mn="'+(it.nombre_proveedor||'').replace(/"/g,"&quot;")+'" style="background:none;border:1px solid var(--acc);border-radius:4px;color:var(--acc);font-size:.58rem;cursor:pointer;padding:.12rem .4rem">🔍 buscar</button>'+
            '<button class="bc-nuevo" data-mk="'+mk+'" style="background:none;border:1px solid #7b61ff;border-radius:4px;color:#a78bfa;font-size:.58rem;cursor:pointer;padding:.12rem .4rem">🆕 es nuevo</button>'+
          '</div>'
        )+
      '</td>'+
      '<td style="padding:.3rem .4rem;text-align:right;white-space:nowrap">'+
        (costoN>0?
          '<div style="color:var(--tx3);font-size:.72rem">u$d '+costoN.toFixed(2)+'</div>'+
          (diff!==null?'<div style="font-size:.6rem;color:'+diffCol+'">'+(diff>0?'+':'')+diff.toFixed(2)+'</div>':'')
          :'<span style="color:var(--bd)">-</span>')+
      '</td>'+
      '<td style="padding:.3rem .4rem;text-align:center;white-space:nowrap">'+
        (stockN!==null?
          '<span style="font-weight:700;color:'+(stockN===0?'#f88':stockN<=3?'var(--yel)':'var(--green)')+'">'+stockN+'u</span>'+
          (viajeN>0?' <span style="font-size:.65rem;color:var(--acc)">&#9992;'+viajeN+'</span>':'')+
          ((_necVentas&&window._bcVentasAgg)?'<div style="font-size:.56rem;color:var(--tx3)" title="Unidades vendidas en los últimos 90 días">🔥 '+(((window._bcVentasAgg[match.id]||{}).u90)||0)+' en 90 d</div>':'')
          :'<span style="color:var(--bd)">-</span>')+
      '</td>'+
      '<td style="padding:.3rem .4rem;text-align:center">'+
        (stockProv!==null?
          '<span style="font-weight:700;font-size:.75rem;color:'+(stockProv===0?'#f88':stockProv<=5?'var(--yel)':'var(--cyan)')+'">'+stockProv+'</span>'
          :'<span style="font-size:.6rem;color:var(--tx3)">s/d</span>')+
      '</td>'+
      '<td style="padding:.3rem .4rem;text-align:center" data-row-idx="'+idx+'">'+
        '<input type="number" value="'+qty+'" min="0" max="99" data-pedido-idx="'+idx+'" '+
        'style="width:44px;text-align:center;background:'+(qty>0?'var(--gdim)':'var(--sur3)')+
        ';border:1px solid '+(qty>0?'var(--green)':'var(--bd)')+
        ';border-radius:4px;color:'+(qty>0?'var(--green)':'var(--tx)')+
        ';font-size:.72rem;padding:.15rem;font-weight:'+(qty>0?'700':'400')+'">'+
      '</td>'+
      '</td>'+
      '<td style="padding:.2rem;text-align:center;width:28px">'+
        '<button class="bc-lupa" data-mk="'+mk+
        '" data-mi="'+(match?match.id:'null')+
        '" data-mn="'+(it.nombre_proveedor||'').replace(/"/g,"&quot;")+
        '" title="Buscar y equiparar" style="background:none;border:none;cursor:pointer;font-size:.9rem;opacity:.7;padding:.1rem">🔍</button>'+
      '</td>'+
    '</tr>';
  }).join('');

  // If controls exist AND we're still on the same provider, only update table body (avoids losing focus on search input)
  var existingControls=document.getElementById('bcListaControls');
  if(existingControls && wrap.getAttribute('data-prov')===nombre){
    var sel=existingControls.querySelector('#bcListaBrandSel');
    if(sel) sel.value=brandVal;
    var counter=document.getElementById('bcListaCounter');
    if(counter) counter.textContent='✅ '+_matchedAll+'/'+items.length+' equip.';
    var ssBtn=document.getElementById('bcSoloSinMatchBtn');
    if(ssBtn){ ssBtn.style.background=soloSinMatch?'#f97316':'transparent'; ssBtn.style.color=soloSinMatch?'#000':'#f97316'; }
    var clearBtn=document.getElementById('bcListaClear');
    if(clearBtn) clearBtn.style.display=(search||brandF||soloNuestras||fStockL||fGenL||fCatL)?'':'none';
    var nBtn=document.getElementById('bcFiltroNuestrasBtn');
    if(nBtn){nBtn.style.background=soloNuestras?'var(--acc)':'transparent';nBtn.style.color=soloNuestras?'#000':'var(--acc)';}
    var sortSel=document.getElementById('bcListaSortSel');
    if(sortSel && sortSel.value!==_sort) sortSel.value=_sort;
    var chipsEl=document.getElementById('bcListaChips');
    if(chipsEl) chipsEl.innerHTML=chipsHtml;
    var tbody=document.getElementById('bcListaTbody');
    if(tbody){ tbody.innerHTML=rows; _bcBindListaQty(tbody, nombre); return; }
  }

  // First render (or provider switch): build full structure
  wrap.setAttribute('data-prov', nombre);
  wrap.innerHTML=
    '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:.4rem;flex-wrap:wrap;gap:.3rem">'+
      '<div style="display:flex;align-items:center;gap:.5rem">'+
        '<div style="font-weight:700;color:var(--acc);font-size:.82rem">'+nombre+'</div>'+
        '<div style="font-size:.72rem;color:var(--tx3)">'+items.length+' productos</div>'+
      '</div>'+
      (nuestrasCount?'<div style="font-size:.65rem;color:var(--acc)">★ '+nuestrasCount+' marcas conocidas</div>':'<div style="font-size:.65rem;color:var(--tx3)">Sin marcas conocidas</div>')+
      (_dups?'<div style="font-size:.62rem;color:#f97316;margin-top:.1rem" title="Productos con nombre repetido en esta lista del proveedor">⚠️ '+_dups+' duplicado'+(_dups>1?'s':'')+'</div>':'')+
    '</div>'+
    '<div id="bcListaControls" style="display:flex;gap:.4rem;flex-wrap:wrap;align-items:center;margin-bottom:.5rem">'+
      '<div class="sbox" style="flex:1;min-width:160px"><span class="sbi">&#128269;</span>'+
        '<input id="bcListaSearchInp" type="text" placeholder="Buscar producto..." value="'+searchVal+'" style="width:100%">'+
      '</div>'+
      '<select id="bcListaBrandSel" class="sel" style="min-width:140px">'+brandOpts+'</select>'+
      '<select id="bcListaSortSel" class="sel" style="min-width:150px" onchange="window._bcListaSort=this.value;try{localStorage.setItem(\'belle_bc_lista_orden\',this.value);}catch(e){};bcRenderListaCompleta(\''+nombre.replace(/\'/g,"\\'")+'\')" title="Ordenar la lista">'+
        [['','Orden: como vino la lista'],['relevancia','⭐ Relevancia'],['vendidos','🔥 Más vendidos (90 días)'],['az','🔤 Alfabético A → Z'],['za','🔤 Alfabético Z → A'],
         ['marca','🏷️ Por marca'],['genero','♀♂ Por género'],['barato','💲 Más barato'],['caro','💎 Más caro'],['ahorro','📉 Mayor ahorro'],
         ['sinstock','📦 Sin stock primero'],['sinmatch','❌ Sin equiparar primero']].map(function(o){
          return '<option value="'+o[0]+'"'+(_sort===o[0]?' selected':'')+'>'+o[1]+'</option>'; }).join('')+
      '</select>'+
      '<button id="bcFiltroNuestrasBtn" class="btn" style="font-size:.7rem;border:1px solid var(--acc);'+
        (soloNuestras?'background:var(--acc);color:#000;':'background:transparent;color:var(--acc);')+
        '" title="Solo marcas que trabajamos">★ Nuestras</button>'+
      '<button id="bcSoloSinMatchBtn" onclick="window._bcSoloSinMatch=!window._bcSoloSinMatch;bcRenderListaCompleta(\''+nombre.replace(/\'/g,"\\'")+'\')" class="btn" style="font-size:.7rem;border:1px solid #f97316;'+
        (soloSinMatch?'background:#f97316;color:#000;':'background:transparent;color:#f97316;')+
        '" title="Mostrar solo los que faltan equiparar">❌ Solo sin equiparar</button>'+
      '<button onclick="bcSugerirCantidades(\''+nombre.replace(/\'/g,"\\'")+'\')" class="btn" '+
        'style="font-size:.7rem;border:1px solid #fbbf24;background:transparent;color:#fbbf24" '+
        'title="Sugerir cantidades basado en stock y ventas">💡 Sugerir</button>'+
      '<button id="bcListaClear" class="btn btn-g" style="font-size:.7rem;display:'+((search||brandF||soloNuestras||fStockL||fGenL||fCatL||fOfL||fPedL)?'':'none')+'">&#10006; Limpiar</button>'+
      '<span id="bcListaCounter" style="font-size:.7rem;color:var(--tx3)">✅ '+_matchedAll+'/'+items.length+' equip.</span>'+
    '</div>'+
    '<div id="bcListaChips" style="display:flex;gap:.3rem;flex-wrap:wrap;align-items:center;margin-bottom:.5rem">'+chipsHtml+'</div>'+
    '<div class="tbl-wrap"><div class="tbl-scroll"><table class="bc-lista-tbl" style="width:100%">'+
      '<colgroup><col style="width:27%"><col style="width:8%"><col style="width:30%"><col style="width:9%"><col style="width:8%"><col style="width:7%"><col style="width:7%"><col style="width:4%"></colgroup>'+
      '<thead><tr style="font-size:.68rem;background:var(--sur2)">'+
        '<th style="padding:.3rem .4rem;text-align:left">Producto proveedor</th>'+
        '<th style="padding:.3rem .4rem;text-align:right;white-space:nowrap">Precio prov.</th>'+
        '<th style="padding:.3rem .4rem;text-align:left;color:var(--acc)">Nuestro catálogo</th>'+
        '<th style="padding:.3rem .4rem;text-align:right;white-space:nowrap">Costo nuestro</th>'+
        '<th style="padding:.3rem .4rem;text-align:center;white-space:nowrap">Stock/&#9992;</th>'+
        '<th style="padding:.3rem .4rem;text-align:center;white-space:nowrap">Stock prov.</th>'+
        '<th style="padding:.3rem .4rem;text-align:center;width:50px">Pedir</th>'+
      '</tr></thead>'+
      '<tbody id="bcListaTbody">'+rows+'</tbody>'+
    '</table></div></div>';

  // Bind events via addEventListener — no inline onclick with variable names
  // MEJORA (2026-05-12): debounce de búsqueda para no re-renderizar en cada tecla
  var srchInp=document.getElementById('bcListaSearchInp');
  if(srchInp){
    srchInp.oninput=function(){
      bcSearchLista[nombre]=this.value;
      clearTimeout(window._bcSearchDebounce);
      window._bcSearchDebounce = setTimeout(function(){bcRenderListaCompleta(nombre);}, 220);
    };
  }
  // Delegation para lupita de match
  var tbody=document.getElementById('bcListaTbody');
  if(tbody) tbody.onclick=function(e){
    var lup=e.target.closest('.bc-lupa');
    if(lup){ e.stopPropagation(); bcAbrirMatchModal(lup.dataset.mk, lup.dataset.mi==='null'?null:parseInt(lup.dataset.mi), lup.dataset.mn); return; }
    var nb=e.target.closest('.bc-nuevo');
    if(nb){ e.stopPropagation(); bcListaMarcarNuevo(nb.dataset.mk, nombre); return; }
    var dn=e.target.closest('.bc-desnuevo');
    if(dn){ e.stopPropagation(); bcListaQuitarNuevo(dn.dataset.mk, nombre); return; }
  };
  var brandSel=document.getElementById('bcListaBrandSel');
  if(brandSel) brandSel.onchange=function(){ bcBrandLista[nombre]=this.value; bcRenderListaCompleta(nombre); };
  var nuestrasBtn=document.getElementById('bcFiltroNuestrasBtn');
  if(nuestrasBtn) nuestrasBtn.onclick=function(){ bcFiltroNuestras[nombre]=!bcFiltroNuestras[nombre]; bcRenderListaCompleta(nombre); };
  var clearBtn2=document.getElementById('bcListaClear');
  if(clearBtn2) clearBtn2.onclick=function(){ bcSearchLista[nombre]=''; bcBrandLista[nombre]=''; bcFiltroNuestras[nombre]=false; window._bcListaStockF=''; window._bcListaGenF=''; window._bcListaCatF=''; window._bcListaOfF=''; window._bcListaPedF=''; bcRenderListaCompleta(nombre); };
  var tbody2=document.getElementById('bcListaTbody');
  if(tbody2) _bcBindListaQty(tbody2, nombre);
  if(tbody2) tbody2.addEventListener('change',function(e){
    var inp=e.target&&e.target.classList&&e.target.classList.contains('bc-ppinp')?e.target:null;
    if(inp) _bcPropioSet(nombre, parseInt(inp.dataset.ppid), 'precio_usd', inp.value, true);
  });
}

function _bcBindListaQty(tbody, nombre){
  tbody.onchange=function(e){
    var inp=e.target;
    if(!inp||inp.tagName!=="INPUT"||!inp.dataset||!inp.dataset.pedidoIdx) return;
    var idx=parseInt(inp.dataset.pedidoIdx);
    var it=(bcProveedores[nombre]||[])[idx];
    if(!it) return;
    var qty=parseInt(inp.value)||0;
    var nombre_clean=bcTitleCase(it.nombre_proveedor||"");
    bcToggleLista(nombre, idx, qty, nombre_clean, it.precio_usd);
    inp.style.borderColor=qty>0?"var(--green)":"var(--bd)";
    inp.style.background=qty>0?"var(--gdim)":"var(--sur3)";
    inp.style.color=qty>0?"var(--green)":"var(--tx)";
    inp.style.fontWeight=qty>0?"700":"400";
  };
}



/* ───────── segundo tramo ───────── */
// MEJORA 2026-06: agregar TODAS las recomendaciones de un proveedor al pedido (1u c/u)
function bcAgregarTodosRecom(provKey){
  var entries=(window._bcRecomEntries&&window._bcRecomEntries[provKey])||[];
  if(!entries.length){ toast('No hay recomendaciones para agregar','twarn'); return; }
  if(!bcPedidos[provKey]) bcPedidos[provKey]={items:{}};
  // FIX 2026-08 (bug "mismo producto en todas las listas"): al agregar en bloque, solo sumar
  // productos donde ESTE proveedor es el más barato. Reusa el índice CACHEADO (🛠️ auditoría:
  // la versión completa re-macheaba todo el catálogo en cada click de acción).
  var indice=(typeof _bcGetProvIdxCached==='function')?_bcGetProvIdxCached():_bcIndiceProveedores();
  var agregados=0, omitidosCaro=0;
  entries.forEach(function(e){
    var it=e.item; var idx=it._idx;
    var ya=bcPedidos[provKey].items['l'+idx];
    if(ya && ya.qty>0) return; // no pisar lo que ya pusiste
    var prod=e.prod||bcFindInProds(it);
    var pid=prod&&prod.id;
    if(pid!=null){
      var ops=(indice[pid]||[]).slice().sort(function(a,b){return (a.precio||9e9)-(b.precio||9e9);});
      if(ops.length && ops[0].prov!==provKey){ omitidosCaro++; return; } // más barato en otro proveedor
    }
    var provIt=(bcProveedores[provKey]||[])[idx]||{};
    bcPedidos[provKey].items['l'+idx]={nombre:bcTitleCase(it.nombre_proveedor||''),precio:it.precio_usd,qty:1,key:'l'+idx,codigo:provIt.codigo||''};
    agregados++;
  });
  draftSave();
  bcRenderFloating();
  bcRenderPedidos();
  bcRenderRecomendaciones();
  var msg = agregados ? ('➕ '+agregados+' agregados (1u c/u)') : 'No se agregó nada nuevo';
  if(omitidosCaro) msg += ' · '+omitidosCaro+' omitidos (más baratos en otro proveedor)';
  toast(msg,'tok');
}

function bcRenderRecomendaciones(){
  var wrap=document.getElementById('bcRecomContent');
  if(!wrap) return;
  var keys=Object.keys(bcProveedores);
  if(!keys.length){
    wrap.innerHTML="<div class='empty' style='padding:1.5rem'>Cargá al menos un proveedor para ver recomendaciones.</div>";
    return;
  }
  wrap.innerHTML="<div class='loading'><div class='spin'></div>Calculando recomendaciones...</div>";

  setTimeout(function(){

    // ═══ PASO 1: análisis de cada item de cada proveedor ═══
    // Calculamos UNA vez todos los datos y los filtramos después.
    var byProv = {}; // provKey → [{item, prod, matchScore, tipos:[...], info}]

    keys.forEach(function(provKey){
      var provItems = bcProveedores[provKey] || [];
      byProv[provKey] = [];

      provItems.forEach(function(item, idx){
        item._idx = idx;
        var match = bcFindInProds(item);

        // Calcular score con el match si existe
        var matchScore = match ? _bcScoreDe(item, match) : 0;   // 2026-12-23: manual / lista propia = 1

        var entry = {
          item: item,
          prod: match,
          matchScore: matchScore,
          matchPct: Math.round(matchScore*100),
          tipos: [],
          info: '',
          urgencia: 0
        };

        if(!match){
          entry.tipos.push('nuevo');
          entry.info = 'No está en tu catálogo';
        } else {
          // FIX 2026-08 (auditoría reservas): en este sistema stock_actual YA es lo disponible
          // (reservar hace stock−N / reserva+N). Antes acá se restaba reserva OTRA vez y se
          // sub-estimaba el disponible (recomendaba reponer de más). La reserva queda como info.
          var reserva = match.reserva||0;
          var stock = match.stock_actual||0;
          var enViaje = match.en_viaje||0;
          var cat = String(match.cat||'3').replace('.0','');
          var costo = match.costo_ind||0;
          var vendido = match.vendido_david||0;
          var resTxt = reserva>0 ? (' · '+reserva+' reservadas') : '';

          // Sin stock + sin viaje
          if(stock===0 && enViaje===0){
            entry.tipos.push('nunca');
            entry.urgencia = Math.max(entry.urgencia, 5);
            entry.info = 'Sin disponible · sin pedido en viaje'+resTxt;
          } else if(stock===0){
            entry.tipos.push('sin');
            entry.urgencia = Math.max(entry.urgencia, 4);
            entry.info = 'Sin disponible (✈️ '+enViaje+' u en viaje)'+resTxt;
          } else if(stock<=3){
            entry.tipos.push('bajo');
            entry.urgencia = Math.max(entry.urgencia, 3);
            entry.info = stock+' u libres'+resTxt;
          }

          // Más vendidos (cat S/1, stock bajo)
          if((cat==='S'||cat==='1') && stock<=5){
            entry.tipos.push('top');
            entry.urgencia = Math.max(entry.urgencia, cat==='S'?4:3);
            if(!entry.info) entry.info = '★ cat '+cat+' · '+vendido+' u vendidas';
          }

          // Mejor precio (5%+ menos que el costo nuestro)
          if(costo>0 && item.precio_usd && item.precio_usd < costo*0.95){
            var ahorroPct = ((costo-item.precio_usd)/costo*100).toFixed(0);
            entry.tipos.push('precio');
            entry.urgencia = Math.max(entry.urgencia, 2);
            entry.ahorroPct = ahorroPct;
            if(!entry.info) entry.info = '-'+ahorroPct+'% vs costo histórico (u$d '+costo.toFixed(2)+')';
          }
        }

        if(entry.tipos.length) byProv[provKey].push(entry);
      });

      // Ordenar entries por urgencia desc, luego matchScore desc
      byProv[provKey].sort(function(a,b){
        if(b.urgencia !== a.urgencia) return b.urgencia - a.urgencia;
        return b.matchScore - a.matchScore;
      });
    });

    // ═══ PASO 2: aplicar filtros ═══
    var fMacheo = window._bcRecomFiltroMacheo; // 100, 90, 70, -1, 0
    var fTipo   = window._bcRecomFiltroTipo;
    var fProv   = window._bcRecomProvSel;
    // 🆕 2026-08: búsqueda por texto + género + categoría rotación
    var fQR = bcNorm(window._bcRecomQ||'');
    var fQRw = fQR.split(' ').filter(function(w){return w.length>=1;});
    var fGenR = window._bcRecomGen||'';
    var fCatR = window._bcRecomCat||'';

    function passFilter(entry){
      // Filtro macheo
      if(fMacheo === 0){
        // Solo sin match
        if(entry.prod) return false;
      } else if(fMacheo === -1){
        // Cualquiera (no filtra macheo)
      } else {
        // Threshold mínimo
        if(!entry.prod) return false;
        if(entry.matchPct < fMacheo) return false;
      }
      // Filtro tipo
      if(fTipo !== 'todas'){
        if(entry.tipos.indexOf(fTipo) < 0) return false;
      }
      // 🆕 2026-08: búsqueda (nombre del proveedor + nombre del catálogo)
      if(fQRw.length){
        var hay = bcNorm((entry.item&&entry.item.nombre_proveedor)||'');
        if(entry.prod) hay += ' ' + bcNorm((entry.prod.empresa||'')+' '+(entry.prod.nombre||''));
        for(var _qi=0;_qi<fQRw.length;_qi++){ if(hay.indexOf(fQRw[_qi])<0) return false; }
      }
      // 🆕 2026-08: género (del catálogo si está macheado, si no del nombre del proveedor)
      if(fGenR){
        var g = entry.prod ? _bcGenDeProd(entry.prod) : '';
        if(!g) g = _bcGenItem(entry.item||{});
        if(g!==fGenR) return false;
      }
      // 🆕 2026-08: categoría rotación (solo aplica a macheados)
      if(fCatR){
        if(!entry.prod) return false;
        if(String(entry.prod.cat||'').replace('.0','').trim().toUpperCase()!==fCatR) return false;
      }
      return true;
    }

    // ═══ PASO 3: stats globales (sobre TODO, no sobre el filtro) ═══
    var stats = {
      total: 0, conMatch: 0, sinMatch: 0,
      match100: 0, match90: 0, match70: 0,
      sin: 0, bajo: 0, top: 0, precio: 0, nuevo: 0, nunca: 0
    };
    keys.forEach(function(k){
      byProv[k].forEach(function(e){
        stats.total++;
        if(e.prod){
          stats.conMatch++;
          if(e.matchPct >= 100) stats.match100++;
          else if(e.matchPct >= 90) stats.match90++;
          else if(e.matchPct >= 70) stats.match70++;
        } else {
          stats.sinMatch++;
        }
        e.tipos.forEach(function(t){ if(stats[t]!=null) stats[t]++; });
      });
    });

    // ═══ PASO 4: renderizar barra de filtros ═══
    var html = '';
    html += '<div style="background:var(--sur2);border:1px solid var(--bd);border-radius:8px;padding:.7rem;margin-bottom:.8rem">';

    // 🆕 2026-08 Línea 0: búsqueda + género + categoría
    html += '<div style="display:flex;gap:.4rem;flex-wrap:wrap;align-items:center;margin-bottom:.5rem">';
    html += '<div class="sbox" style="flex:1;min-width:160px"><span class="sbi">🔍</span>'+
      '<input id="bcRecomSearch" type="text" placeholder="Buscar en recomendaciones..." value="'+_esc(window._bcRecomQ||'')+'" autocomplete="off" '+
      'oninput="window._bcRecomQ=this.value;clearTimeout(window._bcRecomQT);window._bcRecomQT=setTimeout(function(){bcRenderRecomendaciones();var _i=document.getElementById(\'bcRecomSearch\');if(_i){_i.focus();_i.setSelectionRange(_i.value.length,_i.value.length);}},250)" style="width:100%"></div>';
    var _rGenOpts=[{v:'',lbl:'Todos'},{v:'fem',lbl:'♀ Fem',col:'#f472b6'},{v:'mas',lbl:'♂ Masc',col:'#60a5fa'},{v:'U',lbl:'⚧ U',col:'#a78bfa'}];
    html += '<span style="font-size:.62rem;color:var(--tx3);font-weight:700;text-transform:uppercase">Género:</span>';
    _rGenOpts.forEach(function(o){
      var act=fGenR===o.v; var col=o.col||'var(--acc)';
      html += '<button onclick="window._bcRecomGen=\''+o.v+'\';bcRenderRecomendaciones()" style="background:'+(act?col:'transparent')+';color:'+(act?'#000':col)+';border:1px solid '+(act?col:'var(--bd)')+';border-radius:5px;padding:.22rem .5rem;cursor:pointer;font-size:.68rem;font-weight:'+(act?'700':'500')+'">'+o.lbl+'</button>';
    });
    html += '<span style="font-size:.62rem;color:var(--tx3);font-weight:700;text-transform:uppercase;margin-left:.3rem">Cat:</span>';
    [{v:'',lbl:'Todas'},{v:'S',lbl:'S',col:'#fbbf24'},{v:'1',lbl:'1'},{v:'2',lbl:'2'},{v:'3',lbl:'3'},{v:'N',lbl:'N',col:'#f43f5e'}].forEach(function(o){
      var act=fCatR===o.v; var col=o.col||'var(--acc)';
      html += '<button onclick="window._bcRecomCat=\''+o.v+'\';bcRenderRecomendaciones()" style="background:'+(act?col:'transparent')+';color:'+(act?'#000':col)+';border:1px solid '+(act?col:'var(--bd)')+';border-radius:5px;padding:.22rem .5rem;cursor:pointer;font-size:.68rem;font-weight:'+(act?'700':'500')+'">'+o.lbl+'</button>';
    });
    html += '</div>';

    // Línea 1: filtros de macheo
    html += '<div style="display:flex;gap:.3rem;flex-wrap:wrap;align-items:center;margin-bottom:.5rem">';
    html += '<span style="font-size:.65rem;color:var(--tx3);font-weight:700;text-transform:uppercase;letter-spacing:.04em;margin-right:.3rem">Calidad de macheo:</span>';
    var optionsMacheo = [
      {v:100, lbl:'🎯 Exacto 100%', cnt:stats.match100, tip:'Solo productos que coinciden 100% (nombre + ml)'},
      {v:90,  lbl:'✅ 90% o más',   cnt:stats.match100+stats.match90, tip:'Productos con macheo alta confianza'},
      // 🔧 2026-05-26: contador corregido (antes solo sumaba match100+match70, faltaba match90)
      {v:70,  lbl:'⚠️ 70% o más',  cnt:stats.match100+stats.match90+stats.match70, tip:'Incluye matches de menor confianza (revisar manualmente)'},
      {v:-1,  lbl:'📋 Todos',        cnt:stats.total,    tip:'Sin filtro de macheo (incluye sin match)'},
      {v:0,   lbl:'❌ Sin match',    cnt:stats.sinMatch, tip:'Solo productos que NO existen en tu catálogo'}
    ];
    optionsMacheo.forEach(function(o){
      var act = fMacheo === o.v;
      html += '<button onclick="window._bcRecomFiltroMacheo='+o.v+';bcRenderRecomendaciones()" '+
        'title="'+_esc(o.tip)+'" '+
        'style="background:'+(act?'var(--acc)':'transparent')+';color:'+(act?'#000':'var(--tx)')+';'+
        'border:1px solid '+(act?'var(--acc)':'var(--bd)')+';border-radius:5px;padding:.25rem .55rem;cursor:pointer;'+
        'font-size:.7rem;font-weight:'+(act?'700':'500')+'">'+o.lbl+' <span style="opacity:.7">('+o.cnt+')</span></button>';
    });
    html += '</div>';

    // Línea 2: filtros de tipo
    html += '<div style="display:flex;gap:.3rem;flex-wrap:wrap;align-items:center;margin-bottom:.5rem">';
    html += '<span style="font-size:.65rem;color:var(--tx3);font-weight:700;text-transform:uppercase;letter-spacing:.04em;margin-right:.3rem">Tipo:</span>';
    var optionsTipo = [
      {v:'todas',  lbl:'📋 Todas',         cnt:stats.total,  col:'var(--acc)'},
      {v:'nunca',  lbl:'🚨 Nunca repuesto', cnt:stats.nunca,  col:'#ef4444'},
      {v:'sin',    lbl:'⚠️ Sin stock',     cnt:stats.sin,    col:'#f97316'},
      {v:'bajo',   lbl:'🔻 Stock bajo',    cnt:stats.bajo,   col:'#fbbf24'},
      {v:'top',    lbl:'⭐ Top vendidos',   cnt:stats.top,    col:'#22c55e'},
      {v:'precio', lbl:'💰 Mejor precio',  cnt:stats.precio, col:'#22d3ee'},
      {v:'nuevo',  lbl:'🆕 No en catálogo',cnt:stats.nuevo,  col:'#a855f7'}
    ];
    optionsTipo.forEach(function(o){
      if(o.cnt === 0 && o.v !== 'todas') return;
      var act = fTipo === o.v;
      html += '<button onclick="window._bcRecomFiltroTipo=\''+o.v+'\';bcRenderRecomendaciones()" '+
        'style="background:'+(act?o.col:'transparent')+';color:'+(act?'#000':o.col)+';'+
        'border:1px solid '+o.col+';border-radius:5px;padding:.25rem .55rem;cursor:pointer;'+
        'font-size:.7rem;font-weight:'+(act?'700':'500')+'">'+o.lbl+' <span style="opacity:.7">('+o.cnt+')</span></button>';
    });
    html += '</div>';

    // Línea 3: selector de proveedor + acciones rápidas
    html += '<div style="display:flex;gap:.4rem;flex-wrap:wrap;align-items:center">';
    html += '<span style="font-size:.65rem;color:var(--tx3);font-weight:700;text-transform:uppercase;letter-spacing:.04em">Proveedor:</span>';
    html += '<select onchange="window._bcRecomProvSel=this.value;bcRenderRecomendaciones()" '+
      'style="background:var(--sur);border:1px solid var(--bd);color:var(--tx);border-radius:5px;padding:.2rem .4rem;font-size:.72rem;cursor:pointer">';
    html += '<option value="todos"'+(fProv==='todos'?' selected':'')+'>Todos ('+keys.length+')</option>';
    keys.forEach(function(k){
      var n = byProv[k].length;
      html += '<option value="'+_esc(k)+'"'+(fProv===k?' selected':'')+'>'+_esc(k)+' ('+n+' recoms)</option>';
    });
    html += '</select>';

    // Acciones rápidas
    html += '<span style="margin-left:auto;display:flex;gap:.3rem;flex-wrap:wrap">';
    html += '<button onclick="bcRecargarCatalogo()" title="Recargar productos desde la BD por si el stock cambió" '+
      'style="background:rgba(100,116,139,.15);border:1px solid var(--bd);color:var(--tx2);border-radius:5px;padding:.25rem .55rem;cursor:pointer;font-size:.7rem;font-weight:600">🔄 Recargar catálogo</button>';
    html += '<button onclick="bcAccionRapida(\'sin\')" title="Elegir cantidad y aplicar a productos sin stock matcheados al 100%" '+
      'style="background:rgba(239,68,68,.15);border:1px solid #ef4444;color:#ef4444;border-radius:5px;padding:.25rem .55rem;cursor:pointer;font-size:.7rem;font-weight:600">⚡ Reponer agotados</button>';
    html += '<button onclick="bcAccionRapida(\'top\')" title="Elegir cantidad y aplicar a top vendidos con stock bajo" '+
      'style="background:rgba(34,197,94,.15);border:1px solid #22c55e;color:#22c55e;border-radius:5px;padding:.25rem .55rem;cursor:pointer;font-size:.7rem;font-weight:600">⚡ Pedir todos los top</button>';
    html += '<button onclick="bcAccionRapida(\'precio\')" title="Elegir cantidad y aplicar a productos con buen precio" '+
      'style="background:rgba(34,211,238,.15);border:1px solid #22d3ee;color:#22d3ee;border-radius:5px;padding:.25rem .55rem;cursor:pointer;font-size:.7rem;font-weight:600">⚡ Tomar ofertas</button>';
    html += '</span>';

    html += '</div>';
    html += '</div>';

    // ═══ PASO 5: renderizar lista por proveedor ═══
    var totalMostrados = 0;
    var provsAMostrar = (fProv === 'todos') ? keys : [fProv];

    // 🆕 2026-08: índice cruzado producto→proveedores para marcar el MÁS BARATO en cada fila.
    // 🛠️ AUDITORÍA: versión cacheada — la completa re-macheaba TODO en cada tecla/chip del render
    var _recIndice = (typeof _bcGetProvIdxCached==='function')?_bcGetProvIdxCached():_bcIndiceProveedores();
    provsAMostrar.forEach(function(provKey){
      var entries = byProv[provKey].filter(passFilter);
      if(!entries.length) return;
      totalMostrados += entries.length;

      // Resumen del proveedor
      var totalGasto = 0, totalUnidades = 0;
      entries.forEach(function(e){
        var ped = bcPedidos[provKey] && bcPedidos[provKey].items && bcPedidos[provKey].items['l'+e.item._idx];
        if(ped && ped.qty>0){
          totalGasto += (ped.qty * e.item.precio_usd);
          totalUnidades += ped.qty;
        }
      });

      // Header del proveedor
      html += '<div style="background:var(--sur2);border:1px solid var(--bd);border-radius:8px;margin-bottom:.7rem;overflow:hidden">';
      window._bcRecomEntries=window._bcRecomEntries||{}; window._bcRecomEntries[provKey]=entries;
      html += '<div style="display:flex;justify-content:space-between;align-items:center;padding:.6rem .8rem;background:rgba(0,0,0,.15);border-bottom:1px solid var(--bd)">';
      html += '<div style="font-size:.85rem;font-weight:700;color:var(--acc)">📦 '+_esc(provKey)+'</div>';
      html += '<div style="display:flex;gap:.8rem;align-items:center">';
      html += '<span style="font-size:.7rem;color:var(--tx3)"><b style="color:var(--tx)">'+entries.length+'</b> recomendaciones</span>';
      if(totalUnidades>0){
        html += '<span style="font-size:.7rem;color:var(--green);font-weight:700">'+totalUnidades+' u · u$d '+totalGasto.toFixed(2)+'</span>';
      }
      html += '<button onclick="bcAgregarTodosRecom(\''+String(provKey).replace(/\'/g,"\\'")+'\')" title="Agregar todas estas recomendaciones al pedido (1u c/u, sin pisar lo que ya pusiste)" style="background:rgba(34,197,94,.15);border:1px solid #22c55e;color:#22c55e;border-radius:5px;padding:.2rem .5rem;cursor:pointer;font-size:.66rem;font-weight:700;white-space:nowrap">➕ Agregar todos</button>';
      html += '</div>';
      html += '</div>';

      // Lista de items (mini tabla)
      html += '<table style="width:100%;border-collapse:collapse;font-size:.72rem">';
      html += '<thead><tr style="border-bottom:1px solid var(--bd);color:var(--tx3);font-size:.62rem;text-transform:uppercase;letter-spacing:.03em">';
      html += '<th style="padding:.35rem .5rem;text-align:left;font-weight:600">Producto</th>';
      html += '<th style="padding:.35rem .5rem;text-align:center;font-weight:600;white-space:nowrap" title="% de coincidencia entre el nombre del proveedor y tu catálogo">Match</th>';
      html += '<th style="padding:.35rem .5rem;text-align:center;font-weight:600">Tipo</th>';
      html += '<th style="padding:.35rem .5rem;text-align:right;font-weight:600;white-space:nowrap">Prov</th>';
      html += '<th style="padding:.35rem .5rem;text-align:right;font-weight:600;white-space:nowrap">Costo</th>';
      html += '<th style="padding:.35rem .5rem;text-align:center;font-weight:600">Stock</th>';
      html += '<th style="padding:.35rem .5rem;text-align:center;font-weight:600">Pedir</th>';
      html += '</tr></thead><tbody>';

      entries.slice(0, 200).forEach(function(e, idx){
        var it = e.item;
        var prod = e.prod;
        var ped = bcPedidos[provKey] && bcPedidos[provKey].items && bcPedidos[provKey].items['l'+it._idx];
        var qty = ped ? ped.qty : 0;

        // 🆕 2026-05-26: escala con HÍBRIDO C
        var matchCol = e.matchPct >= 100 ? '#22c55e'
                     : e.matchPct >= 90  ? '#84cc16'
                     : e.matchPct >= 80  ? '#f59e0b'
                     : e.matchPct >= 75  ? '#fb923c'
                     : '#f87171'; // 55-74 fallback de palabras
        var matchTxt = prod ? e.matchPct+'%' : '—';
        var matchTip = prod
          ? 'Coincidencia entre "'+(it.nombre_proveedor||'')+'" y "'+(prod.empresa||'')+' '+_prodMl(prod)+'"'+
            (e.matchPct < 75 ? ' — ⚠️ Match estimado, REVISÁ que sea correcto' :
             e.matchPct < 80 ? ' — REVISÁ, podría ser otro producto' : '')
          : 'Sin match en tu catálogo';

        // Color de fila por urgencia
        var rowBg = e.urgencia >= 4 ? 'rgba(239,68,68,.06)' : e.urgencia >= 3 ? 'rgba(251,191,36,.06)' : (idx%2===1 ? 'var(--sur3)' : 'transparent');

        html += '<tr class="row-hl" style="border-bottom:1px solid var(--bd);background:'+rowBg+'">';

        // Producto: nombre proveedor + (match catálogo)
        html += '<td style="padding:.35rem .5rem;max-width:280px">';
        html += '<div style="color:var(--tx);font-weight:500;font-size:.73rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="'+_esc(it.nombre_proveedor||'')+'">'+_esc(bcTitleCase(it.nombre_proveedor||''))+'</div>';
        if(prod){
          html += '<div style="font-size:.62rem;color:var(--tx3);margin-top:.1rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="'+_esc(prod.empresa+' '+prod.nombre)+'">↔ '+_genCatTag(prod)+_esc(prod.empresa||'')+' '+_esc(_prodMl(prod))+'</div>';
        }
        if(e.info){
          html += '<div style="font-size:.6rem;color:var(--tx2);margin-top:.1rem;font-style:italic">'+_esc(e.info)+'</div>';
        }
        // Lupita para reasignar match
        html += '<button onclick="bcAbrirMatchModal(\''+_bcMK(it).replace(/\'/g,"")+'\','+(prod?prod.id:'null')+',\''+(it.nombre_proveedor||'').replace(/\'/g,"\\'")+'\')" '+
          'title="Reasignar match manualmente" '+
          'style="background:none;border:1px solid var(--bd);border-radius:3px;cursor:pointer;color:var(--tx3);font-size:.55rem;padding:.05rem .25rem;margin-top:.1rem">🔍 Reasignar</button>';
        html += '</td>';

        // Match %
        html += '<td style="padding:.35rem .5rem;text-align:center;white-space:nowrap" title="'+_esc(matchTip)+'">';
        html += '<span style="font-weight:700;color:'+matchCol+';font-size:.78rem">'+matchTxt+'</span>';
        html += '</td>';

        // Tipo (badges)
        html += '<td style="padding:.35rem .5rem;text-align:center;white-space:nowrap">';
        e.tipos.forEach(function(t){
          var tInfo = {
            nunca:  {ic:'🚨', col:'#ef4444'},
            sin:    {ic:'⚠️', col:'#f97316'},
            bajo:   {ic:'🔻', col:'#fbbf24'},
            top:    {ic:'⭐', col:'#22c55e'},
            precio: {ic:'💰', col:'#22d3ee'},
            nuevo:  {ic:'🆕', col:'#a855f7'}
          }[t];
          if(tInfo){
            html += '<span title="'+t+'" style="display:inline-block;padding:.05rem .25rem;background:'+tInfo.col+'22;border-radius:3px;margin:0 .1rem;font-size:.7rem">'+tInfo.ic+'</span>';
          }
        });
        html += '</td>';

        // Precio proveedor + aviso "más barato" (2026-08)
        var _cheapTag='';
        if(prod && prod.id!=null){
          var _ops=(_recIndice[prod.id]||[]).slice().sort(function(a,b){return (a.precio||9e9)-(b.precio||9e9);});
          if(_ops.length){
            var _min=_ops[0];
            if(_min.prov!==provKey && (_min.precio||0) < (it.precio_usd||0) - 1e-9){
              _cheapTag='<div style="font-size:.55rem;color:#22c55e;font-weight:700" title="Está más barato en '+_esc(_min.prov)+'">▼ '+_esc(_min.prov)+' u$d '+(_min.precio||0).toFixed(2)+'</div>';
            } else if(_min.prov===provKey && _ops.length>1){
              _cheapTag='<div style="font-size:.55rem;color:#22c55e;font-weight:700" title="Es el más barato entre los proveedores cargados">✓ más barato</div>';
            }
          }
        }
        html += '<td style="padding:.35rem .5rem;text-align:right;white-space:nowrap;font-weight:700;color:var(--acc)">u$d '+(+it.precio_usd||0).toFixed(2)+_cheapTag+'</td>';

        // Costo nuestro
        html += '<td style="padding:.35rem .5rem;text-align:right;white-space:nowrap">';
        if(prod && prod.costo_ind>0){
          var diff = it.precio_usd - prod.costo_ind;
          var diffCol = diff < -0.5 ? '#22c55e' : diff <= 0.5 ? 'var(--tx3)' : '#ef4444';
          html += '<div style="color:var(--tx2);font-size:.7rem">u$d '+prod.costo_ind.toFixed(2)+'</div>';
          html += '<div style="font-size:.6rem;color:'+diffCol+';font-weight:600">'+(diff>0?'+':'')+diff.toFixed(2)+'</div>';
        } else {
          html += '<span style="color:var(--bd);font-size:.65rem">—</span>';
        }
        html += '</td>';

        // Stock
        html += '<td style="padding:.35rem .5rem;text-align:center;white-space:nowrap">';
        if(prod){
          var stk = prod.stock_actual||0;
          var stkCol = stk===0 ? '#ef4444' : stk<=3 ? '#fbbf24' : '#22c55e';
          var viaje = prod.en_viaje||0;
          html += '<div style="font-weight:700;color:'+stkCol+';font-size:.85rem">'+stk+'</div>';
          if(viaje>0) html += '<div style="font-size:.6rem;color:var(--acc)">✈️'+viaje+'</div>';
          var vendido = prod.vendido_david||0;
          if(vendido>0) html += '<div style="font-size:.55rem;color:var(--tx3)">v:'+vendido+'</div>';
        } else {
          html += '<span style="color:var(--bd)">—</span>';
        }
        html += '</td>';

        // Input pedir
        html += '<td style="padding:.35rem .5rem;text-align:center">';
        html += '<input type="number" min="0" max="99" value="'+qty+'" '+
          'class="bc-rec-qty" '+
          'data-rec-prov="'+_esc(provKey)+'" data-rec-idx="'+it._idx+'" '+
          'data-rec-nombre="'+_esc(it.nombre_proveedor||'')+'" '+
          'data-rec-precio="'+it.precio_usd+'" '+
          'style="width:50px;text-align:center;background:'+(qty>0?'rgba(34,197,94,.15)':'var(--sur)')+';'+
          'border:1px solid '+(qty>0?'#22c55e':'var(--bd)')+';border-radius:5px;'+
          'color:'+(qty>0?'#22c55e':'var(--tx)')+';font-size:.78rem;padding:.25rem;font-weight:'+(qty>0?'700':'400')+'">';
        html += '</td>';

        html += '</tr>';
      });

      if(entries.length > 200){
        html += '<tr><td colspan="7" style="padding:.5rem;text-align:center;color:var(--tx3);font-size:.7rem">Mostrando primeras 200 de '+entries.length+'. Refiná filtros.</td></tr>';
      }

      html += '</tbody></table>';
      html += '</div>';
    });

    // Mensaje si no hay nada
    if(totalMostrados === 0){
      html += '<div class="empty" style="padding:1.5rem;text-align:center">';
      html += '<div style="font-size:.85rem;color:var(--tx2)">No hay recomendaciones con los filtros actuales</div>';
      html += '<div style="font-size:.7rem;color:var(--tx3);margin-top:.4rem">Probá relajar el % de match o cambiar el tipo</div>';
      html += '</div>';
    }

    // Footer con total
    if(totalMostrados > 0){
      html += '<div style="margin-top:.6rem;padding:.5rem .7rem;background:var(--sur2);border:1px solid var(--bd);border-radius:6px;font-size:.7rem;color:var(--tx3);text-align:center">';
      html += 'Total mostrado: <b style="color:var(--tx)">'+totalMostrados+'</b> recomendaciones · '+
        'Filtros: macheo '+(fMacheo===-1?'todos':(fMacheo===0?'sin match':fMacheo+'%'))+', tipo '+fTipo+
        (fProv!=='todos'?', proveedor '+fProv:'')+'</div>';
    }

    wrap.innerHTML = html;

    // Bind inputs de cantidad
    wrap.querySelectorAll('.bc-rec-qty').forEach(function(inp){
      inp.addEventListener('change', function(){
        var qty = Math.max(0, parseInt(this.value)||0);
        var provK = this.dataset.recProv;
        var idx = parseInt(this.dataset.recIdx);
        var nombre = this.dataset.recNombre;
        var precio = parseFloat(this.dataset.recPrecio);
        bcToggleLista(provK, idx, qty, bcTitleCase(nombre), precio);
        this.style.background = qty>0 ? 'rgba(34,197,94,.15)' : 'var(--sur)';
        this.style.borderColor = qty>0 ? '#22c55e' : 'var(--bd)';
        this.style.color = qty>0 ? '#22c55e' : 'var(--tx)';
        this.style.fontWeight = qty>0 ? '700' : '400';
      });
    });

  }, 50);
}

// ════════════════════════════════════════════════════════════════
// ACCIONES RÁPIDAS — agregan cantidades sugeridas a items matcheados al 100%
// ════════════════════════════════════════════════════════════════
// FEAT (2026-05-14): acción rápida con modal para elegir cantidad
function bcAccionRapida(tipo){
  var keys = Object.keys(bcProveedores);
  if(!keys.length){ toast('Sin proveedores cargados','twarn'); return; }

  // Configuración por tipo
  var cfg = {
    sin:    {label:'agotados',          ic:'🚨', col:'#ef4444', defaultQty:6, descripcion:'Productos sin stock (incluye los que no tienen pedido en viaje)', condicion:function(e){ return e.tipos.indexOf('sin')>=0 || e.tipos.indexOf('nunca')>=0; }},
    top:    {label:'top vendidos',      ic:'⭐', col:'#22c55e', defaultQty:4, descripcion:'Productos categoría S o 1 con stock bajo (≤5)', condicion:function(e){ return e.tipos.indexOf('top')>=0; }},
    precio: {label:'con buen precio',   ic:'💰', col:'#22d3ee', defaultQty:3, descripcion:'Productos con descuento ≥5% vs tu costo histórico', condicion:function(e){ return e.tipos.indexOf('precio')>=0; }}
  };
  var c = cfg[tipo];
  if(!c) return;

  // PASO 1: contar cuántos items cumplen la condición
  // 🛠️ 2026-08 AUDITORÍA: (a) respeta el filtro de Proveedor activo de la vista; (b) usa el
  // MISMO score que muestran los chips (_bcFindScoreCache) con umbral 0.90 — antes exigía
  // 0.999 recalculado con otra fórmula y descartaba casi todo sin explicación.
  var provFiltro=(window._bcRecomProvSel && window._bcRecomProvSel!=='todos')?window._bcRecomProvSel:null;
  var matched = [];
  keys.forEach(function(provKey){
    if(provFiltro && provKey!==provFiltro) return;
    var items = bcProveedores[provKey]||[];
    items.forEach(function(item, idx){
      item._idx = idx;
      var match = bcFindInProds(item);
      if(!match) return;
      var score = _bcScoreDe(item, match);   // 2026-12-23: los macheados a mano cuentan como seguros (antes "Reponer agotados" los salteaba)
      if(score < 0.90) return;

      // 🆕 2026-08 (mejora): disponible LIBRE (stock físico − reservado), consistente con recomendaciones.
      // FIX 2026-08 (auditoría reservas): stock_actual YA es lo disponible (no restar reserva de nuevo).
      var stock = (match.stock_actual||0), enViaje = match.en_viaje||0;
      var cat = String(match.cat||'3').replace('.0',''), costo = match.costo_ind||0;
      var tipos = [];
      if(stock===0 && enViaje===0) tipos.push('nunca');
      else if(stock===0) tipos.push('sin');
      else if(stock<=3) tipos.push('bajo');
      if((cat==='S'||cat==='1') && stock<=5) tipos.push('top');
      if(costo>0 && item.precio_usd < costo*0.95) tipos.push('precio');

      if(c.condicion({tipos:tipos})){
        matched.push({provKey:provKey, idx:idx, item:item, match:match});
      }
    });
  });

  // FIX 2026-08 (bug "mismo producto en todas las listas"): de-duplicar por producto de
  // catálogo, quedándonos con el proveedor MÁS BARATO. Antes se agregaba el mismo producto
  // a TODAS las listas de proveedores sin priorizar precio.
  (function(){
    var mejorPorProd = {}, sinId = [];
    matched.forEach(function(m){
      var pid = m.match && m.match.id;
      if(pid==null){ sinId.push(m); return; }
      var prev = mejorPorProd[pid];
      if(!prev || (m.item.precio_usd||1e9) < (prev.item.precio_usd||1e9)){ mejorPorProd[pid] = m; }
    });
    matched = Object.keys(mejorPorProd).map(function(k){ return mejorPorProd[k]; }).concat(sinId);
  })();

  if(matched.length === 0){
    toast('No se encontraron items que cumplan la condición con match 100%','twarn');
    return;
  }

  // PASO 2: agrupar por proveedor para preview
  var porProv = {};
  matched.forEach(function(m){
    if(!porProv[m.provKey]) porProv[m.provKey] = [];
    porProv[m.provKey].push(m);
  });

  // PASO 3: abrir modal de configuración
  var mo = document.getElementById('moAccionRapida');
  if(!mo){
    mo = document.createElement('div');
    mo.id = 'moAccionRapida';
    mo.className = 'mo';
    document.body.appendChild(mo);
  }

  var totalProv = Object.keys(porProv).length;
  var totalItems = matched.length;

  // Preview de items que se afectarán (primeros 15)
  var preview = '';
  Object.keys(porProv).slice(0, 5).forEach(function(provKey){
    var pItems = porProv[provKey];
    preview += '<div style="margin-bottom:.4rem">';
    preview += '<div style="font-size:.7rem;font-weight:700;color:var(--acc);margin-bottom:.2rem">📦 '+_esc(provKey)+' ('+pItems.length+')</div>';
    preview += '<ul style="margin:0;padding-left:1.2rem;font-size:.68rem;color:var(--tx2)">';
    pItems.slice(0, 4).forEach(function(m){
      var stock = m.match.stock_actual||0;
      var viaje = m.match.en_viaje||0;
      var stockTxt = '<span style="color:'+(stock===0?'#ef4444':'#22c55e')+'">'+stock+'u</span>'+(viaje>0?' ✈️'+viaje:'');
      preview += '<li style="margin:.1rem 0">'+_esc(_nomMl(m.item.nombre_proveedor||'',m.match&&m.match.id))+' <span style="color:var(--tx3)">('+stockTxt+'<span style="color:var(--tx3)">)</span></span></li>';
    });
    if(pItems.length > 4) preview += '<li style="color:var(--tx3);font-style:italic">... y '+(pItems.length-4)+' más</li>';
    preview += '</ul></div>';
  });
  if(Object.keys(porProv).length > 5){
    preview += '<div style="font-size:.65rem;color:var(--tx3);font-style:italic;text-align:center">+ '+(Object.keys(porProv).length-5)+' proveedores más</div>';
  }

  var html = "<div class='md' style='max-width:540px;width:96%;max-height:90vh;overflow-y:auto'>";
  html += "<div class='md-h' style='background:"+c.col+"22;border-bottom:2px solid "+c.col+"'><span style='color:"+c.col+";font-weight:700'>"+c.ic+" Acción rápida: "+c.label+"</span><button onclick=\"document.getElementById('moAccionRapida').classList.remove('open')\" class='xb'>×</button></div>";
  html += "<div class='md-b'>";

  // Descripción
  html += "<div style='background:var(--sur2);border-radius:6px;padding:.5rem;margin-bottom:.7rem;font-size:.72rem;color:var(--tx2)'>"+_esc(c.descripcion)+"</div>";

  // Stats
  html += "<div style='display:grid;grid-template-columns:1fr 1fr;gap:.5rem;margin-bottom:.8rem'>";
  html += "<div style='background:var(--sur2);border-radius:6px;padding:.6rem;text-align:center'>";
  html += "<div style='font-size:.6rem;color:var(--tx3);text-transform:uppercase;letter-spacing:.04em'>Items que cumplen</div>";
  html += "<div style='font-size:1.4rem;font-weight:700;color:"+c.col+"'>"+totalItems+"</div>";
  html += "</div>";
  html += "<div style='background:var(--sur2);border-radius:6px;padding:.6rem;text-align:center'>";
  html += "<div style='font-size:.6rem;color:var(--tx3);text-transform:uppercase;letter-spacing:.04em'>Proveedores afectados</div>";
  html += "<div style='font-size:1.4rem;font-weight:700;color:var(--tx)'>"+totalProv+"</div>";
  html += "</div>";
  html += "</div>";

  // Input de cantidad
  html += "<div style='background:var(--sur);border:2px solid "+c.col+";border-radius:8px;padding:.8rem;margin-bottom:.8rem'>";
  html += "<label style='display:block;font-size:.72rem;color:var(--tx3);font-weight:600;text-transform:uppercase;letter-spacing:.04em;margin-bottom:.4rem'>¿Cuántas unidades de CADA producto?</label>";
  html += "<div style='display:flex;align-items:center;gap:.6rem'>";
  html += "<button onclick='var i=document.getElementById(\"bcAccionQty\");i.value=Math.max(1,(parseInt(i.value)||0)-1);_bcAccionPreviewTotal()' style='background:var(--sur2);border:1px solid var(--bd);color:var(--tx);border-radius:6px;width:32px;height:32px;cursor:pointer;font-size:1.1rem;font-weight:700'>−</button>";
  html += "<input id='bcAccionQty' type='number' min='1' max='99' value='"+c.defaultQty+"' oninput='_bcAccionPreviewTotal()' style='flex:1;text-align:center;background:var(--sur2);border:1px solid "+c.col+";color:"+c.col+";font-size:1.6rem;font-weight:700;padding:.4rem;border-radius:6px'>";
  html += "<button onclick='var i=document.getElementById(\"bcAccionQty\");i.value=Math.min(99,(parseInt(i.value)||0)+1);_bcAccionPreviewTotal()' style='background:var(--sur2);border:1px solid var(--bd);color:var(--tx);border-radius:6px;width:32px;height:32px;cursor:pointer;font-size:1.1rem;font-weight:700'>+</button>";
  html += "</div>";
  // Total estimado
  html += "<div id='bcAccionTotalPreview' style='margin-top:.5rem;text-align:center;font-size:.75rem;color:var(--tx2)'></div>";
  html += "</div>";

  // Preview
  html += "<div style='font-size:.65rem;color:var(--tx3);font-weight:700;text-transform:uppercase;letter-spacing:.04em;margin-bottom:.3rem'>Vista previa</div>";
  html += "<div style='background:var(--sur2);border-radius:6px;padding:.5rem;max-height:200px;overflow-y:auto;margin-bottom:.7rem'>"+preview+"</div>";

  // Footer warning
  html += "<div style='background:rgba(251,191,36,.1);border:1px solid #fbbf24;border-radius:6px;padding:.5rem;margin-bottom:.7rem;font-size:.65rem;color:var(--tx2)'>⚠️ Esto <b>sobrescribirá</b> las cantidades existentes de estos items en el pedido. Los items que no cumplen la condición no se tocan.</div>";

  // Botones
  html += "<div style='display:flex;gap:.4rem;justify-content:flex-end'>";
  html += "<button onclick=\"document.getElementById('moAccionRapida').classList.remove('open')\" class='btn btn-g' style='font-size:.78rem'>Cancelar</button>";
  html += "<button onclick=\"_bcAplicarAccionRapida('"+tipo+"')\" class='btn' style='font-size:.8rem;background:"+c.col+";color:#000;font-weight:700'>"+c.ic+" Aplicar a "+totalItems+" items</button>";
  html += "</div>";

  html += "</div></div>";
  mo.innerHTML = html;

  // Guardar el set de matched en el modal para usar después
  mo._matched = matched;
  mo._tipo = tipo;
  mo._cfg = c;

  mo.classList.add('open');

  // Calcular total inicial
  setTimeout(_bcAccionPreviewTotal, 50);
}

// Calcula el costo total estimado con la cantidad actual
function _bcAccionPreviewTotal(){
  var mo = document.getElementById('moAccionRapida');
  if(!mo || !mo._matched) return;
  var qty = parseInt((document.getElementById('bcAccionQty')||{}).value) || 0;
  var totalUSD = 0;
  var totalU = 0;
  var yaPed=_bcYaPedidoPorProd();
  mo._matched.forEach(function(m){
    var p=_bcAccionPedir(m, qty, yaPed);   // 2026-12-23: la misma cuenta que se aplica (antes mostraba cantidad × todos)
    totalU += p;
    totalUSD += p * (m.item.precio_usd||0);
  });
  var el = document.getElementById('bcAccionTotalPreview');
  if(el){
    el.innerHTML = 'Total: <b style="color:var(--tx)">'+totalU+' unidades</b> · <b style="color:'+mo._cfg.col+'">u$d '+totalUSD.toFixed(2)+'</b>';
  }
}

// 2026-12-23: producto del catálogo de una línea del pedido, con la regla de la confirmación: lista propia por su producto,
// después el macheo manual (con la clave del renglón) y por último el automático. null = nuevo o sin equiparar.
function _bcProdDeLinea(k, it){
  var pi=_bcProvItDe(k,it);
  if(pi._propio && pi.producto_id) return _bcProdGet(pi.producto_id);
  var key=_bcMK(pi)||bcNorm(it.nombre||'');
  if(bcManualMatches[key]===-1) return null;
  if(bcManualMatches[key]) return _bcProdGet(bcManualMatches[key]);
  return bcFindInProds(pi);
}
// 2026-12-23: unidades de cada producto que ya están en los pedidos del borrador (cualquier proveedor), con la misma regla de
// producto que la confirmación. Sirve para no pedir dos veces lo mismo a dos proveedores.
function _bcYaPedidoPorProd(excluir){
  var out={};
  Object.keys(bcPedidos||{}).forEach(function(k){
    var its=(bcPedidos[k]&&bcPedidos[k].items)||{};
    Object.keys(its).forEach(function(key){
      var it=its[key]; if(!it||!(it.qty>0)) return;
      if(excluir && excluir.prov===k && excluir.key===key) return;
      var m=_bcProdDeLinea(k,it);
      if(m && m.id!=null) out[m.id]=(out[m.id]||0)+it.qty;
    });
  });
  return out;
}
// cuánto pedir en una acción rápida: objetivo − (disponible + en viaje + lo que ya está pedido en OTRO renglón)
// (stock_actual YA es lo disponible: antes se le restaba la reserva otra vez y se pedía de más)
function _bcAccionPedir(m, qty, yaPed){
  var mt=m.match||{};
  var enEste=(bcPedidos[m.provKey]&&bcPedidos[m.provKey].items&&bcPedidos[m.provKey].items['l'+m.idx]&&bcPedidos[m.provKey].items['l'+m.idx].qty)||0;
  var otros=Math.max(0, ((yaPed||{})[mt.id]||0)-enEste);
  var dispFut=Math.max(0, mt.stock_actual||0)+(mt.en_viaje||0)+otros;
  return Math.max(0, qty-dispFut);
}
// Aplica la acción rápida con la cantidad elegida
function _bcAplicarAccionRapida(tipo){
  var mo = document.getElementById('moAccionRapida');
  if(!mo || !mo._matched) return;
  var qty = parseInt((document.getElementById('bcAccionQty')||{}).value) || 0;
  if(qty < 1){ toast('Cantidad inválida','twarn'); return; }

  // 🛠️ 2026-08 AUDITORÍA: la cantidad es un OBJETIVO — se descuenta lo que ya tenés
  // disponible + en viaje (antes pedía 6u de algo con 12 en viaje). Igual que Sugerir.
  var aplicados = 0, omitidos = 0;
  var yaPed=_bcYaPedidoPorProd();
  mo._matched.forEach(function(m){
    var pedir = _bcAccionPedir(m, qty, yaPed);
    if(pedir < 1){ omitidos++; return; }
    if(!bcPedidos[m.provKey]) bcPedidos[m.provKey] = {items:{}};
    bcPedidos[m.provKey].items['l'+m.idx] = {
      nombre: m.item.nombre_proveedor,
      precio: m.item.precio_usd,
      qty: pedir,
      key: 'l'+m.idx,
      codigo: m.item.codigo||''
    };
    aplicados++;
  });

  mo.classList.remove('open');
  draftSave();
  bcRenderRecomendaciones();
  bcRenderPedidos();
  bcRenderFloating();
  toast('✅ '+aplicados+' item(s) agregados (objetivo '+qty+'u, descontando stock libre + en viaje)'+(omitidos?' · '+omitidos+' ya cubiertos':''),'tok');
}

// FEAT (2026-05-14): forzar recarga del catálogo desde Supabase
function bcRecargarCatalogo(silent){
  if(!silent) toast('Recargando catálogo...','tinfo');
  // 🛠️ 2026-08 AUDITORÍA: primero traer, DESPUÉS decidir. Antes reseteaba TODAS las cachés
  // y re-macheaba todo cada 2 minutos (auto-refresh) aunque el catálogo no hubiera cambiado
  // — congelaba la pantalla en pleno armado de pedido. bcMatchCache (proveedor↔proveedor)
  // no depende del catálogo: no se toca nunca desde acá.
  return apiGet('productos','select=*&activo=is.true&order=empresa,nombre&limit=2000').then(function(data){
    if(!Array.isArray(data)){
      if(!silent) toast('Error recargando','terr');
      return;
    }
    var sig=data.length+'|'+data.reduce(function(s,p){return s+(p.id||0)+(p.stock_actual||0)*7+(p.en_viaje||0)*13+Math.round((p.costo_ind||0)*100);},0);
    var sinCambios=(window._bcCatSig===sig);
    prods = data; try{_mlIndexar(prods);}catch(e){}
    window._bcCatTs = Date.now();
    window._bcCatSig = sig;
    var inf=document.getElementById('bcCatInfo');
    if(inf){ var h=new Date().toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'}); inf.textContent='catálogo '+prods.length+' · '+h; }
    if(!silent) toast(sinCambios?'✅ Catálogo al día ('+prods.length+' productos, sin cambios)':'✅ Catálogo actualizado ('+prods.length+' productos)','tok');
    if(silent && sinCambios) return; // auto-refresh sin cambios: no tocar nada
    _bcResetFindCache();
    if(typeof bcWarmMatchCache==='function') bcWarmMatchCache();
    // Re-renderizar vista actual (sin volver a resetear las cachés)
    if(typeof bcRenderAllViews === 'function') bcRenderAllViews(true);
  }).catch(function(e){
    if(!silent) toast('Error: '+(e&&e.message||''),'terr');
  });
}

// ════════════════════════════════════════════════════════════════
// FEAT (2026-05-13): BÚSQUEDA GLOBAL — busca en todos los proveedores
// y también en el catálogo Belle, con sugerencias y ordenación
// ════════════════════════════════════════════════════════════════
window._bcBusquedaQuery = '';

function bcRenderBusqueda(){
  var wrap = document.getElementById('bcBusquedaContent');
  if(!wrap) return;
  var keys = Object.keys(bcProveedores);

  var html = '';

  // Search input
  html += '<div style="background:var(--sur2);border:1px solid var(--bd);border-radius:8px;padding:.8rem;margin-bottom:.7rem">';
  html += '<div style="font-size:.85rem;font-weight:700;color:var(--acc);margin-bottom:.4rem">🔎 Búsqueda global</div>';
  html += '<div style="font-size:.7rem;color:var(--tx3);margin-bottom:.5rem">Buscá un producto en TODAS las listas de proveedores y en tu catálogo a la vez.</div>';
  html += '<div class="sbox" style="margin-bottom:.4rem"><span class="sbi">🔍</span>';
  html += '<input id="bcBusquedaInput" type="text" placeholder="Ej: khamrah, lattafa yara, afnan 9pm..." value="'+_esc(window._bcBusquedaQuery)+'" '+
    'style="width:100%;font-size:.85rem;padding:.5rem">';
  html += '</div>';
  // 🆕 2026-08: filtros rápidos de género y stock sobre los resultados
  var _bq=function(varName,val,label,color){
    var act=(window[varName]||'')===val; var col=color||'var(--acc)';
    return '<span onclick="window.'+varName+'=\''+val+'\';bcRenderBusqueda()" style="cursor:pointer;padding:.2rem .5rem;border-radius:12px;font-size:.64rem;white-space:nowrap;border:1px solid '+(act?col:'var(--bd)')+';background:'+(act?col+'22':'var(--sur)')+';color:'+(act?col:'var(--tx2)')+';font-weight:'+(act?'700':'400')+'">'+label+'</span>';
  };
  html += '<div style="display:flex;gap:.3rem;flex-wrap:wrap;align-items:center;margin-bottom:.4rem">';
  html += '<span style="font-size:.6rem;color:var(--tx3)">Género:</span>'+
    _bq('_bcBusqGen','','Todos')+_bq('_bcBusqGen','fem','♀ Fem','#f472b6')+_bq('_bcBusqGen','mas','♂ Masc','#60a5fa')+_bq('_bcBusqGen','U','U','#a78bfa');
  html += '<span style="font-size:.6rem;color:var(--tx3);margin-left:.4rem">Stock:</span>'+
    _bq('_bcBusqStock','','Todos')+_bq('_bcBusqStock','sin','🔴 Sin stock','#ef4444')+_bq('_bcBusqStock','bajo','🟡 Poco (1-3)','#f59e0b')+_bq('_bcBusqStock','con','🟢 Con stock','#22c55e');
  html += '</div>';
  html += '<div style="font-size:.65rem;color:var(--tx3)">💡 Tip: ignora tildes, mayúsculas y orden de palabras.</div>';
  html += '</div>';

  // Results
  html += '<div id="bcBusquedaResults"></div>';

  wrap.innerHTML = html;

  // Bind con debounce
  var inp = document.getElementById('bcBusquedaInput');
  if(inp){
    inp.addEventListener('input', function(){
      window._bcBusquedaQuery = this.value;
      clearTimeout(window._bcBusquedaDebounce);
      window._bcBusquedaDebounce = setTimeout(_bcEjecutarBusqueda, 220);
    });
    setTimeout(function(){ inp.focus(); }, 80);
  }

  // Ejecutar búsqueda inicial si hay query
  if(window._bcBusquedaQuery) _bcEjecutarBusqueda();
}

function _bcEjecutarBusqueda(){
  var resultsEl = document.getElementById('bcBusquedaResults');
  if(!resultsEl) return;
  var q = (window._bcBusquedaQuery||'').trim();
  if(!q || q.length < 2){
    resultsEl.innerHTML = '<div style="text-align:center;padding:1.5rem;color:var(--tx3);font-size:.85rem">Escribí al menos 2 letras para buscar</div>';
    return;
  }

  var qNorm = bcNorm(q);
  var keys = Object.keys(bcProveedores);

  // Buscar en proveedores
  var resultsProv = []; // {prov, item, score}
  keys.forEach(function(k){
    (bcProveedores[k]||[]).forEach(function(item, idx){
      item._idx = idx;
      var itName = bcNorm(item.nombre_norm || item.nombre_proveedor || '');
      if(!itName) return;
      // Match: que TODAS las palabras de la query aparezcan en el nombre
      var qWords = qNorm.split(' ').filter(function(w){return w.length>=2;});
      var allFound = qWords.length>0 && qWords.every(function(qw){ return itName.indexOf(qw) >= 0; }); // 🛠️ sin palabras válidas no matchea todo
      if(allFound){
        var sim = bcSim(qNorm, itName);
        resultsProv.push({prov:k, item:item, score:sim});
      }
    });
  });
  resultsProv.sort(function(a,b){return b.score - a.score;});
  // 🆕 2026-08: filtros de género/stock sobre resultados de proveedores
  var _fBG=window._bcBusqGen||'', _fBS=window._bcBusqStock||'';
  if(_fBG||_fBS){
    resultsProv=resultsProv.filter(function(r){
      var m=bcFindInProds(r.item);
      if(_fBG){
        var g=m?_bcGenDeProd(m):'';
        if(!g) g=_bcGenItem(r.item||{});
        if(g!==_fBG) return false;
      }
      if(_fBS){
        if(!m) return false;
        var s=m.stock_actual||0;
        if(_fBS==='sin'&&s!==0) return false;
        if(_fBS==='bajo'&&!(s>=1&&s<=3)) return false;
        if(_fBS==='con'&&!(s>3)) return false;
      }
      return true;
    });
  }

  // Buscar en catálogo Belle
  var resultsCat = []; // {prod, score}
  (prods||[]).forEach(function(p){
    var pn = bcNorm((p.empresa||'') + ' ' + (p.nombre||''));
    if(!pn) return;
    if(_fBG && _bcGenDeProd(p)!==_fBG) return;
    if(_fBS){
      var _ps=p.stock_actual||0;
      if(_fBS==='sin'&&_ps!==0) return;
      if(_fBS==='bajo'&&!(_ps>=1&&_ps<=3)) return;
      if(_fBS==='con'&&!(_ps>3)) return;
    }
    var qWords = qNorm.split(' ').filter(function(w){return w.length>=2;});
    var allFound = qWords.length>0 && qWords.every(function(qw){ return pn.indexOf(qw) >= 0; }); // 🛠️ sin palabras válidas no matchea todo
    if(allFound){
      var sim = bcSim(qNorm, pn);
      resultsCat.push({prod:p, score:sim});
    }
  });
  resultsCat.sort(function(a,b){return b.score - a.score;});

  // Render
  var html = '';

  // Catálogo Belle
  if(resultsCat.length){
    html += '<div style="background:var(--sur2);border:1px solid var(--bd);border-radius:8px;margin-bottom:.7rem;overflow:hidden">';
    html += '<div style="padding:.5rem .7rem;background:rgba(168,85,247,.15);border-bottom:1px solid var(--bd);font-size:.78rem;font-weight:700;color:#a855f7">📚 En tu catálogo ('+resultsCat.length+')</div>';
    html += '<table style="width:100%;border-collapse:collapse;font-size:.72rem">';
    html += '<thead><tr style="border-bottom:1px solid var(--bd);color:var(--tx3);font-size:.6rem;text-transform:uppercase">';
    html += '<th style="padding:.35rem .5rem;text-align:left">Producto</th>';
    html += '<th style="padding:.35rem .5rem;text-align:right">Costo</th>';
    html += '<th style="padding:.35rem .5rem;text-align:center">Stock</th>';
    html += '<th style="padding:.35rem .5rem;text-align:center">Vendido</th>';
    html += '<th style="padding:.35rem .5rem;text-align:center">Cat</th>';
    html += '</tr></thead><tbody>';
    resultsCat.slice(0,30).forEach(function(r, idx){
      var p = r.prod;
      var stk = p.stock_actual||0;
      var stkCol = stk===0?'#ef4444':stk<=3?'#fbbf24':'#22c55e';
      var rowBg = idx%2===1?'var(--sur3)':'transparent';
      html += '<tr class="row-hl" style="border-bottom:1px solid var(--bd);background:'+rowBg+'">';
      html += '<td style="padding:.35rem .5rem"><div style="font-weight:500;color:var(--tx)">'+_genCatTag(p)+_esc(p.empresa||'')+' '+_esc(_prodMl(p))+'</div></td>';
      html += '<td style="padding:.35rem .5rem;text-align:right;color:var(--acc);font-weight:600">u$d '+((p.costo_ind||0).toFixed(2))+'</td>';
      html += '<td style="padding:.35rem .5rem;text-align:center"><span style="font-weight:700;color:'+stkCol+';font-size:.85rem">'+stk+'</span>';
      if(p.en_viaje>0) html += '<div style="font-size:.55rem;color:var(--acc)">✈️'+p.en_viaje+'</div>';
      html += '</td>';
      html += '<td style="padding:.35rem .5rem;text-align:center;color:var(--tx2)">'+(p.vendido_david||0)+'</td>';
      html += '<td style="padding:.35rem .5rem;text-align:center"><span style="font-size:.62rem;background:var(--sur3);padding:.05rem .3rem;border-radius:3px;color:var(--tx2)">'+String(p.cat||'').replace('.0','')+'</span></td>';
      html += '</tr>';
    });
    html += '</tbody></table>';
    html += '</div>';
  }

  // En proveedores (agrupado por proveedor)
  if(resultsProv.length){
    // Agrupar por proveedor
    var porProv = {};
    resultsProv.forEach(function(r){
      if(!porProv[r.prov]) porProv[r.prov] = [];
      porProv[r.prov].push(r);
    });

    Object.keys(porProv).forEach(function(provKey){
      var entries = porProv[provKey];
      html += '<div style="background:var(--sur2);border:1px solid var(--bd);border-radius:8px;margin-bottom:.7rem;overflow:hidden">';
      html += '<div style="padding:.5rem .7rem;background:rgba(255,160,0,.15);border-bottom:1px solid var(--bd);font-size:.78rem;font-weight:700;color:var(--acc)">📦 '+_esc(provKey)+' ('+entries.length+')</div>';

      html += '<table style="width:100%;border-collapse:collapse;font-size:.72rem">';
      html += '<thead><tr style="border-bottom:1px solid var(--bd);color:var(--tx3);font-size:.6rem;text-transform:uppercase">';
      html += '<th style="padding:.35rem .5rem;text-align:left">Producto</th>';
      html += '<th style="padding:.35rem .5rem;text-align:right">Precio</th>';
      html += '<th style="padding:.35rem .5rem;text-align:center">Stock cat.</th>';
      html += '<th style="padding:.35rem .5rem;text-align:center">Pedir</th>';
      html += '</tr></thead><tbody>';
      entries.slice(0,30).forEach(function(r, idx){
        var it = r.item;
        var match = bcFindInProds(it);
        var stkInfo = match ? (match.stock_actual||0) : null;
        var ped = bcPedidos[provKey] && bcPedidos[provKey].items && bcPedidos[provKey].items['l'+it._idx];
        var qty = ped ? ped.qty : 0;
        var rowBg = idx%2===1?'var(--sur3)':'transparent';
        html += '<tr class="row-hl" style="border-bottom:1px solid var(--bd);background:'+rowBg+'">';
        html += '<td style="padding:.35rem .5rem"><div style="font-weight:500;color:var(--tx)">'+_esc(it.nombre_proveedor||'')+'</div>';
        if(match){
          html += '<div style="font-size:.6rem;color:var(--tx3)">↔ '+_genCatTag(match)+_esc(match.empresa||'')+' '+_esc(_prodMl(match))+'</div>';
        }
        html += '</td>';
        html += '<td style="padding:.35rem .5rem;text-align:right;color:var(--acc);font-weight:700">u$d '+(+it.precio_usd||0).toFixed(2)+'</td>';
        html += '<td style="padding:.35rem .5rem;text-align:center">';
        if(stkInfo !== null){
          var stkCol = stkInfo===0?'#ef4444':stkInfo<=3?'#fbbf24':'#22c55e';
          html += '<span style="font-weight:700;color:'+stkCol+'">'+stkInfo+'u</span>';
        } else {
          html += '<span style="color:var(--bd);font-size:.65rem">—</span>';
        }
        html += '</td>';
        html += '<td style="padding:.35rem .5rem;text-align:center">';
        html += '<input type="number" min="0" max="99" value="'+qty+'" '+
          'class="bc-busq-qty" '+
          'data-busq-prov="'+_esc(provKey)+'" data-busq-idx="'+it._idx+'" '+
          'data-busq-nombre="'+_esc(it.nombre_proveedor||'')+'" '+
          'data-busq-precio="'+it.precio_usd+'" '+
          'style="width:50px;text-align:center;background:'+(qty>0?'rgba(34,197,94,.15)':'var(--sur)')+';'+
          'border:1px solid '+(qty>0?'#22c55e':'var(--bd)')+';border-radius:4px;'+
          'color:'+(qty>0?'#22c55e':'var(--tx)')+';font-size:.75rem;padding:.2rem;font-weight:'+(qty>0?'700':'400')+'">';
        html += '</td>';
        html += '</tr>';
      });
      html += '</tbody></table>';
      html += '</div>';
    });
  }

  if(!resultsCat.length && !resultsProv.length){
    html += '<div style="text-align:center;padding:1.5rem;color:var(--tx3);font-size:.85rem">Sin resultados para "'+_esc(q)+'"</div>';
  }

  resultsEl.innerHTML = html;

  // Bind quantity inputs
  resultsEl.querySelectorAll('.bc-busq-qty').forEach(function(inp){
    inp.addEventListener('change', function(){
      var qty = Math.max(0, parseInt(this.value)||0);
      var provK = this.dataset.busqProv;
      var idx = parseInt(this.dataset.busqIdx);
      var nombre = this.dataset.busqNombre;
      var precio = parseFloat(this.dataset.busqPrecio);
      bcToggleLista(provK, idx, qty, bcTitleCase(nombre), precio);
      this.style.background = qty>0?'rgba(34,197,94,.15)':'var(--sur)';
      this.style.borderColor = qty>0?'#22c55e':'var(--bd)';
      this.style.color = qty>0?'#22c55e':'var(--tx)';
      this.style.fontWeight = qty>0?'700':'400';
    });
  });
}


// MEJORA (2026-05-12): cache para evitar recalcular match con catálogo en cada render.
// Se invalida al recargar prods o al cambiar matches manuales.
window._bcFindCache = {};
window._bcFindScoreCache = {};
window._bcFindCacheReady = false;
function _bcResetFindCache(){
  window._bcDatosVer=(window._bcDatosVer||0)+1;
  window._bcFindCache = {};
  window._bcFindScoreCache = {};
  window._bcFindCacheReady = false;
  // FIX (2026-05-12): invalidar también caches de normalización
  window._bcNormCache = {};
  window._bcWordsCache = {};
  window._bcMarcaCache = {};
  // FIX (2026-05-13): cache de volumen
  window._bcVolumenCache = {};
}

// FIX (2026-06) BUG #1: pre-calentar el cache de match en SEGUNDO PLANO (en tandas),
// para que cambiar de solapa entre proveedores sea instantáneo (no se tilde).
// El trabajo pesado (bcFindInProds de cada item) se hace una vez, repartido en el
// tiempo, en vez de todo de golpe la primera vez que abrís cada solapa.
function bcWarmMatchCache(){
  // 🛠️ 2026-08 AUDITORÍA: si llega una lista NUEVA mientras se está calentando, re-lanzar al
  // terminar (antes la segunda lista quedaba fuera del índice y Reposición decía "no está en tus listas")
  if(window._bcWarming){ window._bcWarmPend=true; return; }
  if(typeof prods==='undefined' || !prods || !prods.length) return;
  var all=[];
  Object.keys(bcProveedores||{}).forEach(function(k){
    (bcProveedores[k]||[]).forEach(function(it){ all.push(it); });
  });
  if(!all.length) return;
  window._bcWarming=true;
  var i=0, CH=20;
  function step(){
    var end=Math.min(i+CH, all.length);
    for(; i<end; i++){ try{ bcFindInProds(all[i]); }catch(e){} }
    if(i<all.length){ setTimeout(step, 0); }
    else {
      window._bcWarming=false;
      if(window._bcWarmPend){ window._bcWarmPend=false; setTimeout(bcWarmMatchCache,0); }
      else { window._bcFindCacheReady=true; }
    }
  }
  setTimeout(step, 0);
}

// ═══════════════════════════════════════════════════════════════════════
// 🎯 MATCHER PROFESIONAL (2026-07) — compara el MODELO del perfume, no la marca.
// Regla: misma marca + mismo volumen + género compatible + tokens del modelo
// idénticos (sin palabras distintivas sobrantes). Si algo distintivo difiere
// (Black, Night, Portrait, Her/Him, Kit…) → NO es el mismo producto.
// ═══════════════════════════════════════════════════════════════════════

// Normalización para matching: pega apóstrofes (Bade'e→Badee), saca tildes y símbolos.
// 2026-12-11 (velocidad): el macheo llamaba a esta función unas 8 veces por cada par renglón × producto, siempre con
// los mismos textos (marcas y nombres del catálogo). Es una cuenta pura (mismo texto → mismo resultado), así que se
// recuerda. Tope de 40.000 textos: si se pasa, se vacía y sigue.
var _bcNMMem=Object.create(null), _bcNMMemN=0;
function _bcNM(s){
  s=String(s||'');
  var c=_bcNMMem[s]; if(c!==undefined) return c;
  c=s.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/['’`´ʼ]/g,'')          // apóstrofes pegados
    .replace(/[^a-z0-9]+/g,' ')
    .replace(/\s+/g,' ').trim();
  if(++_bcNMMemN>40000){ _bcNMMem=Object.create(null); _bcNMMemN=1; }
  _bcNMMem[s]=c;
  return c;
}
// Género (diferenciador de SKU si ambos lo declaran y difieren)
var _BC_GENERO = {her:'F',him:'M',his:'M',men:'M',man:'M',woman:'F',women:'F',homme:'M',femme:'F',
  hombre:'M',mujer:'F',masculino:'M',masculina:'M',femenino:'F',femenina:'F',boy:'M',girl:'F',mens:'M',womens:'F'};
// Palabras genéricas (tipo/conectores/ruido) que NO distinguen un producto de otro
var _BC_GEN = {us:1,usa:1,perf:1,perfume:1,perfumes:1,uni:1,unisex:1,fem:1,masc:1,feminino:1,masculino:1,exdp:1,tester:1,pride:1,edition:1,edicion:1,collection:1,coleccion:1,edp:1,edt:1,edc:1,edn:1,eau:1,de:1,del:1,la:1,el:1,les:1,parfum:1,parfums:1,toilette:1,extrait:1,
  cologne:1,perfume:1,perfumes:1,ml:1,oz:1,fl:1,spr:1,spray:1,vapo:1,vaporisateur:1,natural:1,
  the:1,and:1,y:1,pour:1,for:1,por:1,fragrance:1,fragancia:1,unisex:1,em:1,by:1,new:1};
// Volúmenes comunes (se descartan como el ml)
var _BC_VOL = {'20':1,'25':1,'30':1,'35':1,'40':1,'45':1,'50':1,'55':1,'60':1,'65':1,'70':1,'75':1,
  '80':1,'85':1,'90':1,'100':1,'105':1,'110':1,'115':1,'120':1,'125':1,'150':1,'175':1,'180':1,'200':1,'250':1};

// Extrae los tokens distintivos del MODELO (sin marca, sin genéricas, sin ml) + el género.
function _bcModelo(nombreNorm, marcas){
  var n=' '+nombreNorm+' ';
  (marcas||[]).forEach(function(m){
    var mk=_bcNM(m||''); if(!mk) return;
    n=n.split(' '+mk+' ').join(' ');
    mk.split(' ').forEach(function(w){ if(w.length>=3) n=n.split(' '+w+' ').join(' '); });
  });
  n=n.replace(/\b\d+\s*ml\b/g,' ').replace(/\b\d+\s*oz\b/g,' ');
  var gen=null, set={};
  n.split(/\s+/).forEach(function(w){
    if(!w||w.length<2) return;
    if(_BC_GENERO[w]){ var g=_BC_GENERO[w]; gen = gen==null ? g : (gen===g?g:'X'); return; }
    if(_BC_GEN[w]) return;
    if(_BC_VOL[w]) return;
    if(/^\d+$/.test(w) && w.length<=2) return;   // números sueltos cortos = ruido
    set[w]=1;
  });
  return {toks:Object.keys(set), gen:gen};
}

// 2026-12-11 (velocidad): _bcModelo es una cuenta pura y el macheo la pedía dos veces por cada par renglón × producto,
// casi siempre con los mismos datos. Se recuerda el resultado (que nadie modifica: _bcMatchScore solo lo lee):
//  · lado proveedor: el renglón que se está macheando, contra cada marca del catálogo (se vacía al cambiar de renglón);
//  · lado catálogo: cada producto, por marca del proveedor (tope 60.000 resultados; si se pasa, se vacía y sigue).
var _bcMPK=null, _bcMPMem=null;
function _bcModProv(provN, provMarca, catMarca){
  var k=provN+'\u0001'+(provMarca||'');
  if(_bcMPK!==k || !_bcMPMem){ _bcMPK=k; _bcMPMem=Object.create(null); }
  var c=catMarca||'', r=_bcMPMem[c];
  if(r===undefined){ r=_bcMPMem[c]=_bcModelo(provN, [provMarca, catMarca]); }
  return r;
}
var _bcMCatN=0;
function _bcModCat(ci, catMarca, provMarca){
  var pm=provMarca||'', r=ci.mod[pm];
  if(r===undefined){
    if(++_bcMCatN>60000){ _bcCIMem=Object.create(null); _bcMCatN=1; }   // las fichas se rehacen solas al pedirlas
    r=ci.mod[pm]=_bcModelo(_bcNM(ci.full), [catMarca, provMarca]);
  }
  return r;
}
// Ficha de macheo de un producto del catálogo: lo que antes se rearmaba en CADA comparación (texto completo, marca
// normalizada, volumen). Se guarda por id y se rehace sola si al producto le cambian la marca, el nombre o los ml.
var _bcCIMem=Object.create(null);
function _bcCatInfo(p){
  var c=_bcCIMem[p.id];
  if(c && c.p===p && c.e===p.empresa && c.n===p.nombre && c.ml===p.ml) return c;
  var txt=(p.empresa||'')+' '+(p.nombre||'');
  var full=txt+(p.ml?(' '+p.ml+'ml'):'');
  c={p:p, e:p.empresa, n:p.nombre, ml:p.ml, txt:txt, full:full, b:_bcNM(p.empresa||''), vol:_bcExtraerVolumen(full), mod:Object.create(null)};
  if(p.id!=null) _bcCIMem[p.id]=c;
  return c;
}

// ¿La marca del proveedor es una marca CONOCIDA del catálogo? (para bloquear con confianza)
// 2026-12-11 (velocidad): se recuerda la respuesta por marca; se vacía sola cuando cambia la lista de marcas del catálogo.
var _bcMCRef=null, _bcMCMem=null;
function _bcMarcaConocida(m){
  if(!m) return false;
  var arr=(typeof _bcMarcasCatalogo==='function')?_bcMarcasCatalogo():[];
  if(_bcMCRef!==arr || !_bcMCMem){ _bcMCRef=arr; _bcMCMem=Object.create(null); }
  var r=_bcMCMem[m]; if(r!==undefined) return r;
  var mk=_bcNM(m); r=false;
  for(var i=0;i<arr.length;i++){ if(arr[i].k===mk){ r=true; break; } }
  _bcMCMem[m]=r;
  return r;
}

// Score 0..1 entre una línea de proveedor (cruda) y un producto del catálogo.
// 🔤 Abreviaturas de marca que usan los proveedores en sus listas (NEBULA: "MA AL", "FA", "AL HA"...)
var _BC_MARCA_ALIAS={'ma al':'MAISON ALHAMBRA','m al':'MAISON ALHAMBRA','maison al':'MAISON ALHAMBRA','fa':'FRENCH AVENUE','f avenue':'FRENCH AVENUE','fr avenue':'FRENCH AVENUE','al ha':'AL HARAMAIN','al wa':'AL WATANIAH','jean p':'JEAN PAUL GAULTIER','jpg':'JEAN PAUL GAULTIER','vs':'VICTORIA SECRET','v secret':'VICTORIA SECRET','ch':'CAROLINA HERRERA','ard al':'ARD AL ZAAFARAN','s ferrari':'SCUDERIA FERRARI','scuderia':'SCUDERIA FERRARI','d g':'DOLCE GABBANA','ck':'CALVIN KLEIN'};
// Si el nombre empieza con una abreviatura conocida devuelve {marca, resto}; si no, null.
function _bcAliasMarca(nombre){
  var n=bcNorm(nombre||''); if(!n) return null;
  var ks=Object.keys(_BC_MARCA_ALIAS).sort(function(a,b){return b.length-a.length;});
  for(var i=0;i<ks.length;i++){ var k=ks[i]; if(n===k||n.indexOf(k+' ')===0){ return {marca:_BC_MARCA_ALIAS[k], resto:String(nombre||'').trim().slice(k.length).trim()}; } }
  return null;
}
function _bcMatchScore(provRaw, provMarca, p){
  var ci=_bcCatInfo(p);                    // marca, nombre completo y volumen del producto (se calculan una vez)
  var catMarca=p.empresa||'';
  var provN=_bcNM(provRaw);
  // 1) Marca: si ambas son conocidas y difieren → productos de marcas distintas
  var a=_bcNM(provMarca||''), b=ci.b;
  if(a && b && a!==b && a.indexOf(b)<0 && b.indexOf(a)<0 && _bcMarcaConocida(provMarca)) return 0;
  // 2) Volumen: si ambos lo declaran y difieren → SKU distinto
  var volP=_bcExtraerVolumen(provRaw);
  var catFull=ci.full;
  var volC=ci.vol;
  if(volP!=null && volC!=null && volP!==volC) return 0;
  // 3) Modelo (tokens distintivos) — saco ambas marcas para no contaminar
  var mp=_bcModProv(provN, provMarca, catMarca);
  var mc=_bcModCat(ci, catMarca, provMarca);
  if(!mp.toks.length || !mc.toks.length) return 0;
  // 4) Género: si ambos lo declaran y difieren → distinto (Her ≠ Him)
  if(mp.gen && mc.gen && mp.gen!==mc.gen && mp.gen!=='X' && mc.gen!=='X') return 0;
  // 5) Tokens del modelo deben ser idénticos (sin sobrantes distintivos)
  var setC={}; mc.toks.forEach(function(t){setC[t]=1;});
  var setP={}; mp.toks.forEach(function(t){setP[t]=1;});
  var inter=0, soloP=0, soloC=0;
  mp.toks.forEach(function(t){ setC[t]?inter++:soloP++; });
  mc.toks.forEach(function(t){ if(!setP[t])soloC++; });
  if(inter===0) return 0;
  if(soloP===0 && soloC===0) return 0.99;   // modelo idéntico → match
  return 0;                                  // cualquier palabra distintiva sobrante → distinto
}


// 🛠️ 2026-08 AUDITORÍA: mapa id→producto con caché (se rehace solo si prods cambió).
// Antes cada hit "cacheado" de bcFindInProds hacía un prods.find() lineal (hasta 2000
// comparaciones POR LLAMADA) — era el multiplicador de lentitud de todo el módulo.
function _bcProdGet(id){
  if(typeof prods==='undefined'||!prods) return null;
  var c=window._bcProdByIdCache;
  if(!c || c.ref!==prods || c.n!==prods.length){
    var map={};
    for(var i=0;i<prods.length;i++){ map[prods[i].id]=prods[i]; }
    c=window._bcProdByIdCache={ref:prods,n:prods.length,map:map};
  }
  return c.map[id]||null;
}
// 🔑 CLAVES DE MACHEO MANUAL (2026-09-16)
// Los macheos manuales se guardan por nombre normalizado. Cuando un lector de listas cambia
// cómo arma el nombre (ej. NEBULA: antes "AFNAN 9AM BLANCO", ahora marca aparte + "9AM BLANCO"),
// la clave cambia y los macheos viejos quedan huérfanos. Por eso ahora se buscan por TODAS las
// variantes razonables (con/sin marca, nombre crudo, y código del proveedor).
function _bcClavesDe(item){
  if(!item) return [];
  var out=[], seen={};
  function add(k){ k=bcNorm(k||''); if(k && !seen[k]){ seen[k]=1; out.push(k); } }
  // nombre cortado (catálogo PDF de STAR): la clave principal es el CÓDIGO, porque dos productos distintos
  // (50 ml / 100 ml) pueden compartir el mismo nombre cortado
  if(item._truncado && item.codigo && item.proveedor) add('cod#'+item.proveedor+'#'+item.codigo);
  // 2026-12-23: con el género de la lista (MEGA lo trae aparte: "CLUB DE NUIT EDP 105ML" sale en la lista FEM y en la MASC),
  // la equiparación nueva queda por nombre + género; las guardadas solo por nombre se siguen leyendo
  var _g=_bcGenItem(item); if(_g) add(bcNorm(item.nombre_norm||item.nombre_proveedor||item.nombre||'')+' g'+_g);
  add(item.nombre_norm||item.nombre_proveedor||item.nombre||'');
  add(item.nombre_proveedor||'');
  var marca=String(item.marca||'').trim();
  if(marca && item.nombre_proveedor){
    var conMarca=marca+' '+item.nombre_proveedor;
    add(conMarca);
    try{ if(typeof bcNormalizarNombre==='function') add(bcNormalizarNombre(conMarca)); }catch(e){}
    // nombre_norm con la marca adelante (formato viejo de NEBULA: "Afnan - 9AM Blanco | EDP | 100ml")
    if(item.nombre_norm && bcNorm(item.nombre_norm).indexOf(bcNorm(marca)+' ')!==0) add(marca+' '+item.nombre_norm);
  }
  if(item.codigo && item.proveedor) add('cod#'+item.proveedor+'#'+item.codigo);
  return out;
}
// Devuelve {key, val}: la primera clave que tenga macheo manual (pid, o -1 = "no equiparar");
// si ninguna, key = clave principal y val = undefined.
function _bcManualDe(item){
  var ks=_bcClavesDe(item);
  if(typeof bcManualMatches==='undefined'||!bcManualMatches) return {key:ks[0]||'', val:undefined};
  for(var i=0;i<ks.length;i++){ var v=bcManualMatches[ks[i]]; if(v!==undefined && v!==null) return {key:ks[i], val:v}; }
  return {key:ks[0]||'', val:undefined};
}
// Clave a usar para leer/escribir el macheo manual de un item (la que ya existe, o la principal)
function _bcMK(item){ return _bcManualDe(item).key; }
function bcFindInProds(item){
  // Try to match provider item against our catalog
  if(!prods||!prods.length) return null;
  // FIX (2026-05-13): threshold subido de 0.70 a 0.85 — antes machaba cualquier cosa.
  // Comparar con .nombre + .empresa, no solo nombre, para mejorar match con marcas.
  var nombre=bcNorm(item.nombre_norm||item.nombre_proveedor||'');
  if(!nombre) return null;
  var _nomPlano=nombre, _ig=_bcGenItem(item);
  nombre=_bcFindKey(item);   // "X" FEM y "X" MASC (y la marca aparte, y el código de los cortados) no comparten el resultado guardado
  // 0. Lista propia (nuestro catálogo): el ítem ES el producto, sin adivinar por nombre
  if(item._propio && item.producto_id){ var _pp=_bcProdGet(item.producto_id); if(_pp) return _pp; }
  // 0/1. Macheo manual (buscado por todas las variantes de clave — ver _bcClavesDe)
  var _man=_bcManualDe(item);
  if(_man.val===-1) return null;                       // "Quitar equiparación" → NO machear
  if(_man.val){ var mp=_bcProdGet(_man.val); if(mp) return mp; }  // manual tiene prioridad absoluta
  // 2. Cache: si ya calculamos para este nombre normalizado, devolver
  if(window._bcFindCache.hasOwnProperty(nombre)){
    var cachedId = window._bcFindCache[nombre];
    if(cachedId === null) return null;
    return _bcProdGet(cachedId);
  }
  // 3. Calcular: encontrar TODOS los que matchean fuerte, no solo el primero
  // FIX (2026-05-14): si hay varios productos con score similar, preferir:
  //   1) el que tiene stock > 0
  //   2) el que más se vendió (vendido_david)
  //   3) el que tiene precio más cercano al del proveedor
  // Esto resuelve el caso de productos con varias versiones (50ml/100ml) donde
  // el catálogo tenía datos viejos y matcheaba uno con stock 0.
  var candidatos = [];
  var bestScore = 0;
  var volProv = _bcExtraerVolumen(item.nombre_norm||item.nombre_proveedor||'');
  var provRaw = item.nombre_norm||item.nombre_proveedor||'';
  var provMarca = (typeof _bcMarcaDe==='function') ? _bcMarcaDe(provRaw) : '';
  // 🐛 FIX 2026-09-16: listas que traen la marca en un campo aparte (NEBULA) y el nombre sin marca
  // ("Turathi - Blue | EDP | 100ml"). Sin esto, "Turathi" se tomaba como marca desconocida, se
  // sacaba del modelo y el producto no macheaba. Se compara como "AFNAN Turathi Blue".
  var _mItem=String(item.marca||'').trim();
  // 2026-11-24: si el nombre del ítem YA empieza con una marca conocida del catálogo y es OTRA que item.marca, vale la
  // del nombre (item.marca vino mal de la lista: la lista catálogo de Epic quedó entera como "AFNAN" y el macheo le
  // anteponía AFNAN a todo → solo encontraba los Afnan). Las listas con marca aparte (NEBULA) no se tocan: su nombre
  // no empieza con ninguna marca conocida.
  if(_mItem && provMarca && _bcMarcaConocida(provMarca)){
    var _a=_bcNM(provMarca), _b=_bcNM(_mItem);
    if(_a && _b && _a!==_b && _a.indexOf(_b)<0 && _b.indexOf(_a)<0) _mItem=provMarca;
  }
  if(!_mItem && typeof _bcAliasMarca==='function'){ var _al=_bcAliasMarca(item.nombre_proveedor||provRaw); if(_al){ _mItem=_al.marca; provRaw=_al.marca+' '+_al.resto+(item.nombre_norm&&!_bcExtraerVolumen(_al.resto)&&_bcExtraerVolumen(item.nombre_norm)?' '+_bcExtraerVolumen(item.nombre_norm)+'ml':''); provMarca=_al.marca; } }
  else if(_mItem && bcNorm(provRaw).indexOf(bcNorm(_mItem)+' ')!==0 && bcNorm(provRaw).indexOf(' '+bcNorm(_mItem)+' ')<0){
    provRaw=_mItem+' '+provRaw; provMarca=_mItem;
  }
  prods.forEach(function(p){
    var score = _bcMatchScore(provRaw, provMarca, p);
    // 2026-12-23: concentración (EDT ≠ EDP ≠ Parfum), versión (Le Male ≠ Le Male Elixir), tamaño y género opuesto separan productos
    if(score >= 0.9 && _bcChoca(provRaw, item, p, _bcCatInfo(p))) score=0;
    if(score >= 0.9){
      candidatos.push({prod:p, score:score, pn:''});
      if(score > bestScore) bestScore = score;
    }
  });
  if(_ig && candidatos.length>1){
    candidatos.forEach(function(c){ c._rk=_bcGenRank(_ig, _bcGenProdM(c.prod)); });
    var _minRk=Math.min.apply(null, candidatos.map(function(c){ return c._rk; }));
    candidatos=candidatos.filter(function(c){ return c._rk===_minRk; });
    bestScore=0; candidatos.forEach(function(c){ if(c.score>bestScore) bestScore=c.score; });
  }
  if(!candidatos.length){
    // FALLBACK DIFUSO (2026-07): si el matcher estricto (modelo idéntico) no encontró
    // nada, auto-machear desde 0.70 usando bcSim, y Ger corrige a mano lo que esté mal.
    // Respetamos la marca (no cruzar marcas conocidas distintas); bcSim ya penaliza
    // volúmenes distintos. Se cachea igual que el camino estricto.
    var _fzBest=null, _fzScore=0;
    var _pMarcaN=_bcNM(provMarca||'');
    var _pw=bcWords(provRaw), _fzDiff=99, _fzRk=9;
    prods.forEach(function(p){
      var _ci=_bcCatInfo(p);
      var _cMarcaN=_ci.b;
      if(_pMarcaN && _cMarcaN && _pMarcaN!==_cMarcaN && _pMarcaN.indexOf(_cMarcaN)<0 && _cMarcaN.indexOf(_pMarcaN)<0 && _bcMarcaConocida(provMarca)) return;
      var _catTxt=_ci.txt;
      var _s=bcSim(provRaw, _catTxt);
      var _gr=_ig?_bcGenRank(_ig, _bcGenProdM(p)):0;
      if(_s<0.70) return;
      if(_bcChoca(provRaw, item, p, _ci)) return;   // 2026-12-23: concentración / versión / tamaño (acá el catálogo no traía los ml) / género opuesto
      // 🐛 FIX 2026-09-15: palabra distintiva del catálogo que el proveedor no nombra (o al revés) → otro producto
      if(_bcMatchSospechoso(provRaw, p) || _bcMatchSospechoso(_catTxt, {empresa:'',nombre:provRaw})) return;
      var _d=Math.abs(bcWords(_catTxt).length-_pw.length);
      if(_s>_fzScore || (_s===_fzScore && (_gr<_fzRk || (_gr===_fzRk && _d<_fzDiff)))){ _fzScore=_s; _fzBest=p; _fzDiff=_d; _fzRk=_gr; }
    });
    if(_fzBest && _fzScore>=0.70){
      window._bcFindCache[nombre]=_fzBest.id;
      if(!window._bcFindScoreCache) window._bcFindScoreCache={};
      window._bcFindScoreCache[nombre]=_fzScore; window._bcFindScoreCache[_nomPlano]=_fzScore;
      return _fzBest;
    }
    window._bcFindCache[nombre] = null;
    return null;
  }

  // Filtrar a los que están cerca del mejor score (dentro de 0.05)
  var topCandidatos = candidatos.filter(function(c){ return c.score >= bestScore - 0.05; });

  // Si hay UNO solo, devolver ese
  if(topCandidatos.length === 1){
    var only = topCandidatos[0].prod;
    window._bcFindCache[nombre] = only.id;
    // 🛠️ 2026-08 AUDITORÍA: esta rama no guardaba el score → las vistas recalculaban con
    // bcSim y mostraban % bajos falsos (ej "67% 🔍" en un match correcto del matcher pro),
    // clasificando mal la fila ("no está en tu catálogo") y ocultándola en Recomendaciones.
    if(window._bcFindScoreCache){ window._bcFindScoreCache[nombre] = topCandidatos[0].score; window._bcFindScoreCache[_nomPlano] = topCandidatos[0].score; }
    return only;
  }

  // Múltiples candidatos cerca: aplicar criterios de desempate
  // 1) Si conocemos volumen del proveedor, preferir el que tenga el mismo ml en el nombre
  if(volProv != null){
    var conMismoVol = topCandidatos.filter(function(c){
      var v = _bcExtraerVolumen(c.prod.nombre||'') || (c.prod.ml||null);
      return v === volProv;
    });
    if(conMismoVol.length){
      topCandidatos = conMismoVol;
    }
  }

  // 2) Preferir productos con stock > 0
  var conStock = topCandidatos.filter(function(c){
    return (c.prod.stock_actual||0) > 0;
  });
  if(conStock.length){
    topCandidatos = conStock;
  }

  // 3) Entre los restantes, ordenar por: más vendido > más score > precio cercano
  topCandidatos.sort(function(a,b){
    // Más score primero
    if(b.score !== a.score) return b.score - a.score;
    // Más vendido segundo
    var vA = a.prod.vendido_david||0, vB = b.prod.vendido_david||0;
    if(vA !== vB) return vB - vA;
    // Precio similar (si tiene precio del proveedor)
    if(item.precio_usd && a.prod.costo_ind && b.prod.costo_ind){
      var dA = Math.abs(a.prod.costo_ind - item.precio_usd);
      var dB = Math.abs(b.prod.costo_ind - item.precio_usd);
      return dA - dB;
    }
    return 0;
  });

  var winner = topCandidatos[0].prod;
  window._bcFindCache[nombre] = winner.id;
  // 🆕 2026-05-26: cachear el score del ganador para mostrarlo como chip en UI
  if(!window._bcFindScoreCache) window._bcFindScoreCache = {};
  window._bcFindScoreCache[nombre] = topCandidatos[0].score; window._bcFindScoreCache[_nomPlano] = topCandidatos[0].score;
  return winner;
}


function bcStockBadge(item){
  var m=bcFindInProds(item);
  if(!m) return "";
  var s=m.stock_actual||0;
  var v=m.en_viaje||0;
  var bg=s===0?"rgba(220,50,50,.25)":s<=3?"rgba(255,180,0,.2)":"rgba(80,180,100,.2)";
  var col=s===0?"#f88":s<=3?"var(--yel)":"var(--green)";
  var badge='<span style="margin-left:.35rem;font-size:.6rem;padding:.08rem .3rem;border-radius:8px;font-weight:700;background:'+bg+';color:'+col+'">'+s+'u</span>';
  if(v>0) badge+='<span style="margin-left:.2rem;font-size:.6rem;padding:.08rem .3rem;border-radius:8px;font-weight:700;background:rgba(255,160,0,.2);color:var(--acc)">&#9992;'+v+'</span>';
  return badge;
}


// 🆕 2026-08: filtros persistentes de Datos Cruzados (no se pierden al cambiar de pestaña)
window._bcCruzQ=window._bcCruzQ||'';       // búsqueda
window._bcCruzProv=window._bcCruzProv||''; // ''|'conprov'|'sinprov'|'p:<proveedor>'
window._bcCruzStock=window._bcCruzStock||'';// ''|'sin'|'bajo'|'con'|'viaje'
window._bcCruzCat=window._bcCruzCat||'';   // ''|'S'|'1'|'2'|'3'
window._bcCruzGen=window._bcCruzGen||'';   // ''|'fem'|'mas'|'U'
window._bcCruzPrecio=window._bcCruzPrecio||''; // ''|'masbarato'
window._bcCruzOrden=window._bcCruzOrden||'';   // ''|'ahorro'|'precio'|'stock'|'vendidos'
function bcRenderCruzados(){
  var wrap=document.getElementById('bcCruzadosContent');
  if(!wrap) return;
  var keys=Object.keys(bcProveedores);
  if(!keys.length){
    wrap.innerHTML="<div class='empty'>Carga al menos un proveedor para ver datos cruzados.</div>";
    return;
  }
  wrap.innerHTML="<div class='loading'><div class='spin'></div>Calculando...</div>";
  setTimeout(function(){
    var bar=document.createElement('div');
    bar.style.cssText='display:flex;flex-direction:column;gap:.45rem;margin-bottom:.7rem';
    var provOpts='<option value="">🏭 Proveedor: todos</option>'+
      '<option value="conprov"'+(window._bcCruzProv==='conprov'?' selected':'')+'>Lo tiene ALGÚN proveedor</option>'+
      '<option value="sinprov"'+(window._bcCruzProv==='sinprov'?' selected':'')+'>NINGÚN proveedor lo tiene</option>'+
      keys.map(function(k){ var v='p:'+k; return '<option value="'+_esc(v)+'"'+(window._bcCruzProv===v?' selected':'')+'>Lo tiene '+_esc(k)+'</option>'; }).join('');
    var ordOpts=[['','Orden: original'],['ahorro','💰 Mayor ahorro vs mi costo'],['precio','💲 Proveedor más barato'],['stock','📦 Menos stock primero'],['vendidos','🔥 Más vendidos primero']]
      .map(function(o){ return '<option value="'+o[0]+'"'+(window._bcCruzOrden===o[0]?' selected':'')+'>'+o[1]+'</option>'; }).join('');
    bar.innerHTML=
      '<div style="display:flex;gap:.4rem;flex-wrap:wrap;align-items:center">'+
        '<input type="text" id="cruzSearch" value="'+_esc(window._bcCruzQ||'')+'" placeholder="🔍 Buscar (también en nombres de proveedores)..." '+
          'oninput="clearTimeout(window._bcCruzT);var v=this.value;window._bcCruzT=setTimeout(function(){window._bcCruzQ=v;bcRenderCruzadosTable();},200)" '+
          'style="flex:1;min-width:170px;padding:.35rem .6rem;background:var(--sur2);border:1px solid var(--bd);border-radius:var(--rs);color:var(--tx);font-size:.75rem">'+
        '<select id="cruzProvSel" onchange="window._bcCruzProv=this.value;bcRenderCruzadosTable()" '+
          'style="padding:.35rem .5rem;background:var(--sur2);border:1px solid var(--bd);border-radius:var(--rs);color:var(--tx);font-size:.73rem">'+provOpts+'</select>'+
        '<select id="cruzOrdenSel" onchange="window._bcCruzOrden=this.value;bcRenderCruzadosTable()" '+
          'style="padding:.35rem .5rem;background:var(--sur2);border:1px solid var(--bd);border-radius:var(--rs);color:var(--tx);font-size:.73rem">'+ordOpts+'</select>'+
      '</div>'+
      '<div id="cruzChips"></div>';
    var tblWrap=document.createElement('div');
    tblWrap.id='cruzadosTable';
    wrap.innerHTML='';
    wrap.appendChild(bar);
    wrap.appendChild(tblWrap);
    bcRenderCruzadosTable();
  },100);
}

// Macheo auto producto→proveedor con CACHÉ (antes recalculaba TODO el fuzzy en cada tecla)
function _bcCruzMatchesDe(p, keys){
  var sig=keys.map(function(k){return k+':'+(bcProveedores[k]||[]).length+':'+((window._bcListaVer||{})[k]||0);}).join('|');
  var cache=window._bcCruzMCache;
  if(!cache || cache.sig!==sig){ cache=window._bcCruzMCache={sig:sig, map:{}}; }
  var out={};
  keys.forEach(function(k){
    var manVal=(window._bcManualMatches||{})['cruz#'+p.id+'@@'+k];
    if(manVal===-1){ return; } // descartado a mano
    if(typeof manVal==='string'){
      var mi=(bcProveedores[k]||[]).find(function(it){return (it.nombre_norm||bcNorm(it.nombre_proveedor||''))===manVal;});
      if(mi){ out[k]={item:mi,score:1,manual:true}; return; }
    }
    var ck=p.id+'@@'+k;
    if(cache.map.hasOwnProperty(ck)){
      var c=cache.map[ck];
      if(c && (bcProveedores[k]||[])[c.idx]) out[k]={item:(bcProveedores[k]||[])[c.idx],score:c.score};
      return;
    }
    var best=null, bestScore=0, bestIdx=-1;
    var pFull=(p.empresa||'')+' '+(p.nombre||'')+(p.ml?(' '+p.ml+'ml'):'');
    var pN=bcNorm(pFull);
    (bcProveedores[k]||[]).forEach(function(it,ii){
      var s=bcSim(pN,bcNorm(it.nombre_proveedor||''));
      if(s>bestScore){bestScore=s;best=it;bestIdx=ii;}
    });
    if(best&&bestScore>=0.90){ cache.map[ck]={idx:bestIdx,score:bestScore}; out[k]={item:best,score:bestScore}; }
    else { cache.map[ck]=null; }
  });
  return out;
}
function bcRenderCruzadosTable(){
  var tbl=document.getElementById('cruzadosTable');
  if(!tbl) return;
  var keys=Object.keys(bcProveedores);

  var q=bcNorm(window._bcCruzQ||'');
  var qw=q.split(' ').filter(function(w){return w.length>=1;});
  var fProv=window._bcCruzProv||'', fStock=window._bcCruzStock||'', fCat=window._bcCruzCat||'';
  var fGen=window._bcCruzGen||'', fPrecio=window._bcCruzPrecio||'', orden=window._bcCruzOrden||'';

  // Armar la lista completa una vez (macheos cacheados)
  var all=[];
  (prods||[]).forEach(function(p){
    if(!p.activo) return;
    var pm=_bcCruzMatchesDe(p, keys);
    var mn=null;
    Object.keys(pm).forEach(function(k){ var pr=pm[k].item.precio_usd||0; if(pr>0&&(mn===null||pr<mn)) mn=pr; });
    all.push({prod:p, provMatches:pm, min:mn});
  });

  function okSearch(r){
    if(!qw.length) return true;
    var p=r.prod;
    var hay=bcNorm((p.empresa||'')+' '+(p.nombre||'')+' '+(p.ml||''));
    Object.keys(r.provMatches).forEach(function(k){ hay+=' '+bcNorm(r.provMatches[k].item.nombre_proveedor||''); });
    return qw.every(function(w){ return hay.indexOf(w)>=0; });
  }
  function okProv(r){
    var n=Object.keys(r.provMatches).length;
    if(fProv==='conprov') return n>0;
    if(fProv==='sinprov') return n===0;
    if(fProv.indexOf('p:')===0) return !!r.provMatches[fProv.slice(2)];
    return true;
  }
  function okStock(r){
    var st=r.prod.stock_actual||0;
    if(fStock==='sin') return st===0;
    if(fStock==='bajo') return st>=1&&st<=3;
    if(fStock==='con') return st>3;
    if(fStock==='viaje') return (r.prod.en_viaje||0)>0;
    return true;
  }
  function okCat(r){ if(!fCat) return true; return String(r.prod.cat||'').replace('.0','')===fCat; }
  function okGen(r){
    if(!fGen) return true;
    var g=String(r.prod.genero||'');
    if(fGen==='fem') return g.indexOf('♀')>=0||/^fem/i.test(g);
    if(fGen==='mas') return g.indexOf('♂')>=0||/^mas/i.test(g);
    return g==='U'||/^u$/i.test(g)||/unisex/i.test(g);
  }
  function okPrecio(r){
    if(fPrecio!=='masbarato') return true;
    return r.min!==null && (r.prod.costo_ind||0)>0 && r.min < r.prod.costo_ind-0.01;
  }

  var rows=all.filter(function(r){ return okSearch(r)&&okProv(r)&&okStock(r)&&okCat(r)&&okGen(r)&&okPrecio(r); });

  // Chips con contadores CRUZADOS (cada grupo cuenta con los demás filtros aplicados)
  var chipsEl=document.getElementById('cruzChips');
  if(chipsEl){
    function cnt(fn){ return all.filter(fn).length; }
    var sinMe_stock=function(r){ return okSearch(r)&&okProv(r)&&okCat(r)&&okGen(r)&&okPrecio(r); };
    var sinMe_cat=function(r){ return okSearch(r)&&okProv(r)&&okStock(r)&&okGen(r)&&okPrecio(r); };
    var sinMe_gen=function(r){ return okSearch(r)&&okProv(r)&&okStock(r)&&okCat(r)&&okPrecio(r); };
    var sinMe_pre=function(r){ return okSearch(r)&&okProv(r)&&okStock(r)&&okCat(r)&&okGen(r); };
    function chip(varName,val,label,count,color){
      var cur=window[varName]||'';
      var act=cur===val;
      return '<span onclick="window.'+varName+'=\''+val+'\';bcRenderCruzadosTable()" style="cursor:pointer;padding:.22rem .55rem;border-radius:12px;font-size:.66rem;white-space:nowrap;border:1px solid '+(act?(color||'var(--acc)'):'var(--bd)')+';background:'+(act?(color||'var(--acc)')+'22':'var(--sur2)')+';color:'+(act?(color||'var(--acc)'):'var(--tx2)')+';font-weight:'+(act?'700':'400')+'">'+label+(count!=null?' <b>'+count+'</b>':'')+'</span>';
    }
    var stCount=function(v){ return cnt(function(r){ var old=fStock; fStock=v; var ok=sinMe_stock(r)&&okStock(r); fStock=old; return ok; }); };
    var catCount=function(v){ return cnt(function(r){ var old=fCat; fCat=v; var ok=sinMe_cat(r)&&okCat(r); fCat=old; return ok; }); };
    var genCount=function(v){ return cnt(function(r){ var old=fGen; fGen=v; var ok=sinMe_gen(r)&&okGen(r); fGen=old; return ok; }); };
    var preCount=function(v){ return cnt(function(r){ var old=fPrecio; fPrecio=v; var ok=sinMe_pre(r)&&okPrecio(r); fPrecio=old; return ok; }); };
    var h='<div style="display:flex;gap:.3rem;flex-wrap:wrap;align-items:center">';
    h+='<span style="font-size:.6rem;color:var(--tx3)">Stock:</span>';
    h+=chip('_bcCruzStock','','Todos',stCount(''));
    h+=chip('_bcCruzStock','sin','🔴 Sin stock',stCount('sin'),'#ef4444');
    h+=chip('_bcCruzStock','bajo','🟡 Poco (1-3)',stCount('bajo'),'#f59e0b');
    h+=chip('_bcCruzStock','con','🟢 Con stock',stCount('con'),'#22c55e');
    h+=chip('_bcCruzStock','viaje','✈️ En viaje',stCount('viaje'),'#38bdf8');
    h+='<span style="font-size:.6rem;color:var(--tx3);margin-left:.35rem">Cat:</span>';
    h+=chip('_bcCruzCat','','Todas',catCount(''));
    ['S','1','2','3','N'].forEach(function(c){ h+=chip('_bcCruzCat',c,c,catCount(c),c==='S'?'#fbbf24':c==='N'?'#f43f5e':null); });
    h+='<span style="font-size:.6rem;color:var(--tx3);margin-left:.35rem">Género:</span>';
    h+=chip('_bcCruzGen','','Todos',genCount(''));
    h+=chip('_bcCruzGen','fem','♀ Fem',genCount('fem'),'#f472b6');
    h+=chip('_bcCruzGen','mas','♂ Masc',genCount('mas'),'#60a5fa');
    h+=chip('_bcCruzGen','U','U',genCount('U'),'#a78bfa');
    h+='<span style="font-size:.6rem;color:var(--tx3);margin-left:.35rem">Precio:</span>';
    h+=chip('_bcCruzPrecio','','Todos',preCount(''));
    h+=chip('_bcCruzPrecio','masbarato','💸 Prov. más barato que mi costo',preCount('masbarato'),'#22c55e');
    h+='</div>';
    chipsEl.innerHTML=h;
  }

  // Orden
  function _ah(r){ return (r.min!==null && (r.prod.costo_ind||0)>0) ? (r.prod.costo_ind - r.min) : -1e9; }
  if(orden==='ahorro') rows.sort(function(a,b){ return _ah(b)-_ah(a); });
  else if(orden==='precio') rows.sort(function(a,b){ return (a.min===null?1e9:a.min)-(b.min===null?1e9:b.min); });
  else if(orden==='stock') rows.sort(function(a,b){ return ((a.prod.stock_actual||0)+(a.prod.en_viaje||0))-((b.prod.stock_actual||0)+(b.prod.en_viaje||0)); });
  else if(orden==='vendidos') rows.sort(function(a,b){ return (b.prod.vendido_david||0)-(a.prod.vendido_david||0); });

  if(!rows.length){tbl.innerHTML="<div class='empty'>Sin resultados con estos filtros.</div>";return;}

  var CAP=400;
  var totalRows=rows.length;
  if(rows.length>CAP) rows=rows.slice(0,CAP);
  tbl.innerHTML='<div style="font-size:.68rem;color:var(--tx3);margin-bottom:.4rem">'+totalRows+' productos'+(totalRows>CAP?' · mostrando '+CAP+' (afiná filtros para ver el resto)':'')+'</div>';
  var container=document.createElement('div');
  container.style.overflowX='auto';

  var table=document.createElement('table');
  table.style.cssText='width:100%;border-collapse:collapse;font-size:.72rem';

  // ── Header ────────────────────────────────────────────────────────────
  var thead=document.createElement('thead');
  var hrow=document.createElement('tr');
  hrow.style.cssText='border-bottom:2px solid var(--bd);background:var(--sur2)';

  // Columnas fijas
  var fixedCols=[
    {txt:'Producto',     align:'left',  tip:'Empresa y nombre'},
    {txt:'Cat',          align:'center',tip:'Categoría (S/1/2/3)'},
    {txt:'Stock nuestro',align:'center',tip:'Stock actual en nuestro depósito'},
    {txt:'Costo u$d',    align:'right', tip:'Costo que pagamos al proveedor (ind + log)'}
  ];
  fixedCols.forEach(function(c){
    var th=document.createElement('th');
    th.title=c.tip;
    th.style.cssText='padding:.4rem .5rem;text-align:'+c.align+';white-space:nowrap;font-size:.7rem';
    th.textContent=c.txt;
    hrow.appendChild(th);
  });
  // Columnas por proveedor
  keys.forEach(function(k){
    var th=document.createElement('th');
    th.style.cssText='padding:.4rem .5rem;text-align:center;white-space:nowrap;color:var(--acc);font-size:.7rem;border-left:1px solid var(--bd)';
    th.innerHTML='<div>'+k+'</div><div style="font-size:.58rem;color:var(--tx3);font-weight:400">precio · stock · 🔍 elegir</div>';
    hrow.appendChild(th);
  });
  // Agregar
  var thAdd=document.createElement('th');
  thAdd.style.cssText='padding:.4rem .5rem;text-align:center;white-space:nowrap;font-size:.7rem';
  thAdd.textContent='Agregar';
  hrow.appendChild(thAdd);
  thead.appendChild(hrow);
  table.appendChild(thead);

  // ── Body ──────────────────────────────────────────────────────────────
  var tbody=document.createElement('tbody');
  rows.forEach(function(r,ri){
    var p=r.prod;
    var tr=document.createElement('tr');
    tr.style.cssText='border-bottom:1px solid var(--bd);'+(ri%2===1?'background:var(--sur2)':'');

    // Nombre
    var tdName=document.createElement('td');
    tdName.style.cssText='padding:.35rem .5rem;min-width:150px';
    tdName.innerHTML=
      '<div style="font-size:.62rem;color:var(--tx3)">'+( p.empresa||'')+'</div>'+
      '<div style="color:var(--tx);font-size:.74rem">'+_genCatTag(p)+_admEsc(_prodMl(p))+'</div>';
    tr.appendChild(tdName);

    // Cat
    var cat=String(p.cat||'').replace('.0','');
    var tdCat=document.createElement('td');
    tdCat.style.cssText='padding:.35rem .3rem;text-align:center;font-weight:700;font-size:.78rem;color:'+
      (cat==='S'?'var(--yel)':cat==='1'?'var(--acc)':cat==='2'?'var(--cyan)':cat==='N'?'#f43f5e':'var(--tx3)');
    tdCat.textContent=cat||'-';
    tr.appendChild(tdCat);

    // Stock nuestro
    var stock=p.stock_actual||0;
    var vendido=p.vendido_david||0;
    var viaje=p.en_viaje||0;
    var tdStock=document.createElement('td');
    tdStock.style.cssText='padding:.35rem .3rem;text-align:center;white-space:nowrap';
    tdStock.innerHTML=
      '<div style="font-weight:700;font-size:.82rem;color:'+(stock===0?'#f88':stock<=3?'var(--yel)':'var(--green)')+'">'+stock+'</div>'+
      (viaje>0?'<div style="font-size:.62rem;color:var(--acc);font-weight:700">&#9992; '+viaje+' en viaje</div>':'')+
      (vendido>0?'<div style="font-size:.58rem;color:var(--tx3)">vend: '+vendido+'</div>':'');
    tr.appendChild(tdStock);

    // Costo nuestro
    var costoInd=p.costo_ind||0;
    var tdCosto=document.createElement('td');
    tdCosto.style.cssText='padding:.35rem .5rem;text-align:right;white-space:nowrap';
    if(costoInd>0){
      tdCosto.innerHTML='<div style="font-weight:700;color:var(--tx)">u$d '+costoInd.toFixed(2)+'</div>';
    } else {
      tdCosto.innerHTML='<span style="color:var(--bd)">-</span>';
    }
    tr.appendChild(tdCosto);

    // Columnas proveedor
    keys.forEach(function(k){
      var tdProv=document.createElement('td');
      tdProv.style.cssText='padding:.35rem .5rem;text-align:center;min-width:110px;border-left:1px solid var(--bd)';
      var m=r.provMatches[k];
      if(m){
        var it=m.item;
        var precioProv=it.precio_usd||0;
        var stockProv=it.estoque!=null?it.estoque:null;
        var diff=costoInd>0?(precioProv-costoInd):null;
        var diffHtml='';
        if(diff!==null){
          var diffCol=diff<-1?'var(--green)':diff<=0?'var(--yel)':'#f88';
          diffHtml='<div style="font-size:.58rem;color:'+diffCol+'">'+(diff>0?'+':'')+diff.toFixed(2)+' vs nuestro</div>';
        }
        var stockProvHtml='';
        if(stockProv!==null){
          stockProvHtml='<div style="font-size:.62rem;font-weight:700;color:'+(stockProv===0?'#f88':stockProv<=5?'var(--yel)':'var(--cyan)')+
            '">prov: '+stockProv+' u</div>';
        } else {
          stockProvHtml='<div style="font-size:.58rem;color:var(--tx3)">stock: s/d</div>';
        }
        var _cz_k=k.replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/"/g,'&quot;');
        tdProv.innerHTML=
          '<div style="font-weight:700;color:var(--acc);font-size:.8rem">u$d '+precioProv.toFixed(2)+(m.manual?' <span style="color:#22c55e;font-size:.7rem" title="Equiparado a mano">✓</span>':'')+'</div>'+
          diffHtml+
          stockProvHtml+
          '<div style="font-size:.58rem;color:var(--tx3);max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin:0 auto" title="'+_esc(it.nombre_proveedor||'')+'">'+
            _esc(bcTitleCase(it.nombre_proveedor||''))+
          '</div>'+
          '<div style="margin-top:.22rem;display:flex;justify-content:center;gap:.55rem">'+
            '<span onclick="bcAbrirCrossPicker(\'cruz\',\''+p.id+'\',\''+_cz_k+'\')" title="Cambiar: elegir otro producto de '+_esc(k)+'" style="cursor:pointer;font-size:.68rem;opacity:.85">🔍</span>'+
            '<span onclick="bcCruzDescartar(\''+p.id+'\',\''+_cz_k+'\')" title="Este proveedor NO tiene este producto" style="cursor:pointer;color:#f87171;font-size:.64rem;font-weight:700">✕</span>'+
          '</div>';
      } else {
        var _cz_k2=k.replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/"/g,'&quot;');
        var _czRej=(window._bcManualMatches||{})['cruz#'+p.id+'@@'+k]===-1;
        tdProv.innerHTML='<div style="color:var(--tx3);font-size:.68rem">'+(_czRej?'∅ descartado':'—')+'</div>'+
          '<div style="margin-top:.18rem;display:flex;justify-content:center;gap:.45rem">'+
            '<span onclick="bcAbrirCrossPicker(\'cruz\',\''+p.id+'\',\''+_cz_k2+'\')" title="Buscar y equiparar un producto de '+_esc(k)+'" style="cursor:pointer;font-size:.62rem;color:var(--acc);text-decoration:underline">🔍 elegir</span>'+
            (_czRej?'<span onclick="bcCruzDescartar(\''+p.id+'\',\''+_cz_k2+'\')" title="Volver a automático" style="cursor:pointer;font-size:.62rem;color:var(--tx3)">↺ auto</span>':'')+
          '</div>';
      }
      tr.appendChild(tdProv);
    });

    // Agregar al pedido
    var tdAdd=document.createElement('td');
    tdAdd.style.cssText='padding:.35rem .5rem;white-space:nowrap';
    var hasAnyMatch=Object.keys(r.provMatches).length>0;
    if(hasAnyMatch){
      var addWrap=document.createElement('div');
      addWrap.style.cssText='display:flex;flex-direction:column;gap:.2rem';
      keys.forEach(function(k){
        var m=r.provMatches[k];
        if(!m) return;
        var provIt=m.item;
        var itemIdx=(bcProveedores[k]||[]).indexOf(provIt);
        if(itemIdx<0) return;
        var ped=bcPedidos[k]&&bcPedidos[k].items&&bcPedidos[k].items['l'+itemIdx];
        var curQty=ped?ped.qty:0;
        var row2=document.createElement('div');
        row2.style.cssText='display:flex;align-items:center;gap:.3rem';
        var lbl=document.createElement('span');
        lbl.style.cssText='font-size:.6rem;color:var(--tx3);min-width:40px';
        lbl.textContent=k;
        var inp=document.createElement('input');
        inp.type='number';inp.min=0;inp.max=999;inp.value=curQty;
        inp.style.cssText='width:44px;text-align:center;padding:.2rem;border-radius:4px;'+
          'border:1px solid '+(curQty>0?'var(--green)':'var(--bd)')+';'+
          'background:'+(curQty>0?'var(--gdim)':'var(--sur)')+';'+
          'color:'+(curQty>0?'var(--green)':'var(--tx)')+';font-size:.7rem;font-weight:'+(curQty>0?'700':'400');
        (function(pk,pidx,pnom,ppre,el){
          el.addEventListener('change',function(){
            var qty=Math.max(0,parseInt(this.value)||0);
            bcToggleLista(pk,pidx,qty,bcTitleCase(pnom),ppre);
            this.style.borderColor=qty>0?'var(--green)':'var(--bd)';
            this.style.background=qty>0?'var(--gdim)':'var(--sur)';
            this.style.color=qty>0?'var(--green)':'var(--tx)';
            this.style.fontWeight=qty>0?'700':'400';
          });
        })(k,itemIdx,provIt.nombre_proveedor,provIt.precio_usd,inp);
        row2.appendChild(lbl);row2.appendChild(inp);
        addWrap.appendChild(row2);
      });
      tdAdd.appendChild(addWrap);
    } else {
      tdAdd.innerHTML='<span style="color:var(--bd);font-size:.65rem">sin match</span>';
    }
    tr.appendChild(tdAdd);
    tbody.appendChild(tr);
  });

  table.appendChild(tbody);
  container.appendChild(table);
  tbl.appendChild(container);
}

