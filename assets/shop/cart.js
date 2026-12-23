(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.EliGonCart=api;
})(typeof window==='undefined'?globalThis:window,function(){
  const MAX=99;
  const qty=n=>Math.min(MAX,Math.max(0,Math.floor(Number(n)||0)));
  function validCatalog(items){
    if(!Array.isArray(items))throw new Error('Invalid catalog');
    const ids=new Set();
    for(const p of items){
      if(!p||typeof p.id!=='string'||!/^[a-z0-9-]+$/.test(p.id)||ids.has(p.id)||!Number.isSafeInteger(p.price)||p.price<0||!p.name||!p.description)throw new Error('Invalid product');
      for(const l of ['sr','hu','en'])if(typeof p.name[l]!=='string'||typeof p.description[l]!=='string'||!p.name[l].trim())throw new Error('Missing translation');
      if(typeof p.image!=='string'||!/^assets\/img\/[a-zA-Z0-9_./-]+$/.test(p.image)||p.image.includes('..'))throw new Error('Invalid image');
      if(p.bundleQty!==undefined&&(!Number.isSafeInteger(p.bundleQty)||p.bundleQty<2||!Number.isSafeInteger(p.bundlePrice)||p.bundlePrice<0||p.bundlePrice>=p.bundleQty*p.price))throw new Error('Invalid bundle');
      ids.add(p.id);
    }
    return items;
  }
  function sanitize(raw,products){
    const map=new Map(products.map(x=>[x.id,x]));
    return Object.fromEntries(Object.entries(raw&&typeof raw==='object'?raw:{}).filter(([id,n])=>map.has(id)&&qty(n)>0).map(([id,n])=>[id,qty(n)]));
  }
  function subtotal(p,n){return p.bundleQty?Math.floor(n/p.bundleQty)*p.bundlePrice+(n%p.bundleQty)*p.price:p.price*n;}
  function rows(cart,products){
    const clean=sanitize(cart,products);
    return products.filter(p=>clean[p.id]).map(p=>({product:p,quantity:clean[p.id],subtotal:subtotal(p,clean[p.id])}));
  }
  function total(cart,products){return rows(cart,products).reduce((sum,r)=>sum+r.subtotal,0)}
  function setQty(cart,id,n,products){return sanitize({...cart,[id]:qty(n)},products)}
  return {validCatalog,sanitize,rows,total,setQty};
});
