(() => {
  'use strict';
  const url = 'https://e-learniz-legacy.nizzcuy.workers.dev/site/e-learniz-v2';
  const guest = {id:'guest_archive',nickname:'Tamu',full_name:'Tamu',role:'guest',class_id:2};
  window.archiveGuest = guest;
  // No account lookup, server writes or privileged client credentials on the archive site.
  let snapshot;
  function load() {
    return snapshot ||= fetch(url, {credentials:'omit',cache:'no-store'}).then(async r => {
      if (!r.ok) throw Error('Arsip belum bisa dimuat.');
      const data = await r.json();
      document.documentElement.dataset.source = 'neon';
      return data;
    }).catch(e => { snapshot = null; throw e; });
  }
  class Read {
    constructor(name) { this.name=name; this.filters=[]; this.sorts=[]; }
    select(fields,options={}) { this.head=options.head; return this; }
    eq(k,v) { this.filters.push(row => String(row[k])===String(v)); return this; }
    neq(k,v) { this.filters.push(row => String(row[k])!==String(v)); return this; }
    in(k,vs) { this.filters.push(row => vs.map(String).includes(String(row[k]))); return this; }
    is(k,v) { this.filters.push(row => row[k]===v); return this; }
    or(expression) {
      const terms=expression.split(',').map(x=>x.split('.'));
      this.filters.push(row=>terms.some(([key,op,value])=>
        (op==='eq'||op==='is') && String(row[key])===value));
      return this;
    }
    order(k,o={}) { this.sorts.push([k,o.ascending===false?-1:1]); return this; }
    limit(n) { this.max=n; return this; }
    single() { this.one=true; return this; }
    maybeSingle() { return this.single(); }
    async run() {
      if (this.blocked) return {data:null,error:{message:'Arsip hanya bisa dibaca.'}};
      const data = await load();
      const items=Array.isArray(data[this.name])?data[this.name]:[];
      let rows=items.filter(row=>this.filters.every(fn=>fn(row)));
      for(const [key,sign] of this.sorts.reverse()) {
        rows.sort((a,b)=>sign*(a[key]>b[key]?1:a[key]<b[key]?-1:0));
      }
      const count=rows.length;
      if(this.max!==undefined)rows=rows.slice(0,this.max);
      return {data:this.head?null:this.one?(rows[0]??null):structuredClone(rows),count,error:null};
    }
    then(resolve,reject) { return this.run().then(resolve,reject); }
  }
  for (const method of ['insert','update','delete','upsert']) {
    Read.prototype[method]=function(){this.blocked=true;return this};
  }
  // The original renderers expect this chainable interface.
  window.supabase = {from:name=>new Read(name)};
  const privatePath=/^\/(?:admiii(?:\/|$)|a\/(?:send|scores|feed|forum|class-profil|keaktifan|kirim-tugas|settingacc|user|quiz|inifeedrusak)(?:\.html)?\/?$)/;
  if (privatePath.test(location.pathname)) location.replace('/');
  document.addEventListener('DOMContentLoaded',()=>{
    for(const a of document.querySelectorAll('a[href]')){
      if(a.origin===location.origin && privatePath.test(a.pathname))a.hidden=true;
    }
  });
})();
