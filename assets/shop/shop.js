(function(){
  'use strict';
  const lang=document.documentElement.dataset.shopLang;
  const copy={
    sr:{add:'Dodaj u korpu',empty:'Korpa je prazna.',catalogEmpty:'Proizvodi će uskoro biti dostupni. Za konkretan 3D projekat pošaljite upit.',error:'Katalog trenutno nije dostupan. Pokušajte ponovo kasnije.',remove:'Ukloni',quantity:'Količina',subject:'Upit za porudžbinu – EliGon Studio',greeting:'Poštovani, zainteresovan/a sam za sledeće proizvode:',total:'Međuzbir proizvoda',notes:'Molim vas da potvrdite dostupnost, cenu, rok, način plaćanja i troškove dostave.',note:'Napomena',request:'Pošalji upit e-poštom',copied:'Tekst upita je kopiran.',copy:'Kopiraj upit',copyFailed:'Tekst nije kopiran. Označite i kopirajte ga ručno.',notSent:'Otvara se vaš program za e-poštu; upit morate sami poslati. Ovo nije potvrđena porudžbina.'},
    hu:{add:'Kosárba',empty:'A kosarad üres.',catalogEmpty:'A termékek hamarosan elérhetők. Egyedi 3D projekthez küldj érdeklődést.',error:'A katalógus jelenleg nem érhető el. Próbáld újra később.',remove:'Eltávolítás',quantity:'Darabszám',subject:'Rendelési igény – EliGon Studio',greeting:'Üdvözlöm! A következő termékek iránt érdeklődöm:',total:'Termékek részösszege',notes:'Kérem az elérhetőség, az ár, a határidő, a fizetési mód és a szállítási díj visszaigazolását.',note:'Megjegyzés',request:'Rendelési igény e-mailben',copied:'A rendelési igény szövegét kimásoltuk.',copy:'Igény másolása',copyFailed:'Nem sikerült másolni. Jelöld ki és másold ki kézzel.',notSent:'Az e-mail alkalmazásod megnyílik; az igényt neked kell elküldened. Ez még nem visszaigazolt rendelés.'},
    en:{add:'Add to cart',empty:'Your cart is empty.',catalogEmpty:'Products will be available soon. For a custom 3D project, send an inquiry.',error:'The catalog is unavailable. Please try again later.',remove:'Remove',quantity:'Quantity',subject:'Order inquiry – EliGon Studio',greeting:'Hello! I am interested in the following products:',total:'Product subtotal',notes:'Please confirm availability, price, lead time, payment and shipping costs.',note:'Note',request:'Send inquiry by email',copied:'Inquiry copied.',copy:'Copy inquiry',copyFailed:'Copy failed. Select and copy the text manually.',notSent:'Your email app opens; you must send the message yourself. This is not a confirmed order.'}
  }[lang];
  const labels={sr:{illustration:'Ilustracija',credit:'Dizajn',bundle:'5 kom.',added:'Dodato u korpu'},hu:{illustration:'Illusztráció',credit:'Tervező',bundle:'5 db',added:'Kosárba helyezve'},en:{illustration:'Illustration',credit:'Design',bundle:'5 pcs',added:'Added to cart'}}[lang];
  const personalizationLabel={"sr": "Tekst i boje privezaka", "hu": "Kulcstartók felirata és színe", "en": "Keychain text and colours"}[lang];
  const A=window.EliGonCart,key='eligon-shop-cart-v1',catalog=document.querySelector('#products'),cartList=document.querySelector('#cart-list'),amount=document.querySelector('#cart-total'),count=document.querySelector('#cart-count'),request=document.querySelector('#order-request'),copyBtn=document.querySelector('#copy-request'),notes=document.querySelector('#order-note'),preview=document.querySelector('#order-preview'),status=document.querySelector('#shop-status');
  const details=document.querySelector('#keychain-details'),keychainText=document.querySelector('#keychain-text'),mobileCart=document.querySelector('#mobile-cart'),mobileCount=document.querySelector('#mobile-cart-count'),mobileAmount=document.querySelector('#mobile-cart-total'),cartPanel=document.querySelector('#shop-cart');
  const draftKey='eligon-shop-draft-v1',clearDraft=document.querySelector('#clear-draft');
  let catalogReady=false;
  let cartVisible=false;
  function updateMobileCart(){mobileCart.hidden=cartVisible||!A.rows(cart,products).length;}
  const money=n=>new Intl.NumberFormat(lang==='sr'?'sr-Latn-RS':lang==='hu'?'hu-HU':'en-GB',{maximumFractionDigits:0}).format(n)+' RSD';
  let products=[],cart={};
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{cartVisible=entries[0].isIntersecting;updateMobileCart();},{threshold:0}).observe(cartPanel);
  const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x};
  function loadCart(){try{return JSON.parse(localStorage.getItem(key)||'{}')}catch{return {}}}
  function save(){try{localStorage.setItem(key,JSON.stringify(cart))}catch{}}
  // Unsent text is scoped to this browser tab, never to persistent cart storage.
  function loadDraft(){
    let draft={};
    try{draft=JSON.parse(sessionStorage.getItem(draftKey)||'{}')||{}}catch{}
    keychainText.value=cart['name-keychain']&&typeof draft.keychain==='string'?draft.keychain.slice(0,320):'';
    notes.value=A.rows(cart,products).length&&typeof draft.note==='string'?draft.note.slice(0,500):'';
  }
  function saveDraft(){
    if(!catalogReady)return;
    try{
      if(keychainText.value||notes.value)sessionStorage.setItem(draftKey,JSON.stringify({keychain:keychainText.value.slice(0,320),note:notes.value.slice(0,500)}));
      else sessionStorage.removeItem(draftKey);
    }catch{}
  }
  function change(id,n){cart=A.setQty(cart,id,n,products);save();renderCart();}
  function orderText(){return [copy.greeting,...A.rows(cart,products).map(r=>r.quantity+' × '+r.product.name[lang]+' ('+r.product.id+') – '+money(r.subtotal)),copy.total+': '+money(A.total(cart,products)),cart['name-keychain']&&keychainText.value.trim()?personalizationLabel+':\n'+keychainText.value.trim():'',notes.value.trim()?copy.note+': '+notes.value.trim():'',copy.notes].filter(Boolean).join('\n');}
  function updateRequest(){
    const enabled=catalogReady&&A.rows(cart,products).length>0;
    details.hidden=!cart['name-keychain'];
    if(!cart['name-keychain'])keychainText.value='';
    if(!enabled)notes.value='';
    notes.disabled=!enabled;
    clearDraft.disabled=!enabled||(!keychainText.value&&!notes.value);
    request.disabled=!enabled;copyBtn.disabled=!enabled;preview.value=enabled?orderText():'';
    saveDraft();
  }
  function renderCart(){
    const rows=A.rows(cart,products);cartList.replaceChildren();count.textContent=String(rows.reduce((s,r)=>s+r.quantity,0));amount.textContent=money(A.total(cart,products));document.querySelector('#jump-count').textContent=count.textContent;mobileCount.textContent=count.textContent;mobileAmount.textContent=amount.textContent;updateMobileCart();
    if(!rows.length)cartList.append(el('p',copy.empty));
    for(const {product:p,quantity,subtotal} of rows){
      const row=el('div',undefined,'shop-cart-row'),title=el('strong',p.name[lang]),sub=el('span',money(subtotal),'shop-row-subtotal'),controls=el('div',undefined,'shop-quantity'),minus=el('button','−'),q=el('span',String(quantity)),plus=el('button','+'),remove=el('button',copy.remove,'shop-remove');
      minus.type=plus.type=remove.type='button';minus.setAttribute('aria-label',copy.quantity+' − '+p.name[lang]);plus.setAttribute('aria-label',copy.quantity+' + '+p.name[lang]);minus.onclick=()=>change(p.id,quantity-1);plus.onclick=()=>change(p.id,quantity+1);plus.disabled=quantity>=99;remove.onclick=()=>change(p.id,0);
      controls.append(minus,q,plus,remove);row.append(title,sub,controls);cartList.append(row);
    }
    updateRequest();
  }
  function renderProducts(){
    catalog.replaceChildren();
    if(!products.length){catalog.append(el('p',copy.catalogEmpty,'shop-empty'));return}
    for(const p of products){
      const card=el('article',undefined,'shop-product card'),img=document.createElement('img');img.src='../../'+p.image;img.alt=labels.illustration+': '+p.name[lang];img.loading='lazy';const heading=el('h2',p.name[lang]),desc=el('p',p.description[lang]),price=el('strong',money(p.price),'shop-price'),add=el('button',copy.add,'cta cta-primary');add.type='button';add.onclick=()=>{change(p.id,(cart[p.id]||0)+1);status.textContent=labels.added+': '+p.name[lang];};
      const illustration=el('span',labels.illustration,'shop-image-label');
      card.append(img,illustration,heading,desc,price);
      if(p.bundleQty)card.append(el('span',labels.bundle+' · '+money(p.bundlePrice),'shop-bundle'));
      if(p.credit){const credit=el('div',labels.credit+': ','shop-credit'),link=el('a',p.credit.designer),license=el('a',p.credit.license);link.href=p.credit.url;license.href=p.credit.licenseUrl;link.rel=license.rel='noopener noreferrer';credit.append(link,document.createTextNode(' · '),license);card.append(credit);}
      card.append(add);catalog.append(card)
    }
  }
  clearDraft.onclick=()=>{keychainText.value='';notes.value='';updateRequest();};
  // Restore from storage on back/forward cache navigation as well as reloads.
  window.addEventListener('pageshow',event=>{
    if(event.persisted&&catalogReady){
      cart=A.sanitize(loadCart(),products);loadDraft();renderCart();
    }
  });
  notes.addEventListener('input',updateRequest);
  keychainText.addEventListener('input',updateRequest);
  request.onclick=()=>{if(request.disabled)return;status.textContent=copy.notSent;location.href='mailto:info@eligonstudio.com?subject='+encodeURIComponent(copy.subject)+'&body='+encodeURIComponent(orderText())};
  copyBtn.onclick=async()=>{if(copyBtn.disabled)return;try{await navigator.clipboard.writeText(orderText());status.textContent=copy.copied}catch{preview.focus();preview.select();status.textContent=copy.copyFailed}};
  fetch('../../assets/shop/catalog.json?v=20261224').then(r=>{if(!r.ok)throw Error('catalog');return r.json()}).then(data=>{products=A.validCatalog(data);cart=A.sanitize(loadCart(),products);save();catalogReady=true;loadDraft();renderProducts();renderCart()}).catch(()=>{catalog.replaceChildren(el('p',copy.error));renderCart()});
})();
