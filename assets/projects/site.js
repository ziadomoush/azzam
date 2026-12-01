(function(){
 var d=document.documentElement,k='az-lang';
 function set(l){d.lang=l;d.dir=l==='ar'?'rtl':'ltr';try{localStorage.setItem(k,l)}catch(e){}}
 var l='en';try{l=localStorage.getItem(k)||'en'}catch(e){} set(l);
 document.addEventListener('click',function(e){var b=e.target.closest('[data-lang-toggle]');if(b){set(d.lang==='ar'?'en':'ar')}});
})();
