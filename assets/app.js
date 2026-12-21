(() => {
 const cfg=window.MONKEYSTORIES_CONFIG||{};
 const ready=!!(window.supabase&&cfg.SUPABASE_URL&&cfg.SUPABASE_PUBLISHABLE_KEY&&!cfg.SUPABASE_URL.includes('YOUR_'));
 const client=ready?window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_PUBLISHABLE_KEY):null;
 const $=s=>document.querySelector(s); let posts=[];
 $('#year').textContent=new Date().getFullYear();
 const escape=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function card(p){return `<a class="story-card" href="story.html?id=${encodeURIComponent(p.id)}">${p.cover_url?`<img class="story-cover" loading="lazy" src="${escape(p.cover_url)}" alt="">`:'<div class="story-cover placeholder-cover">MONKEYSTORIES</div>'}<div class="story-card-body"><span class="tag">${escape(p.categories?.name||'Monkeystories')}</span><h3>${escape(p.title)}</h3><p>${escape(p.excerpt||'Open this story to begin reading.')}</p><span class="meta">${p.published_at?new Date(p.published_at).toLocaleDateString('en-US'):'Recently updated'}</span></div></a>`}
 function render(){const q=$('#search').value.trim().toLocaleLowerCase('en');const c=$('#category').value;const list=posts.filter(p=>(!c||p.category_id===c)&&(!q||(p.title+' '+(p.excerpt||'')).toLocaleLowerCase('en').includes(q)));$('#story-grid').innerHTML=list.map((p,i)=>card(p)+(i===5?'<div class="ad-slot home-mid-ad" data-ad-slot="home_inline" hidden></div>':'')).join('');$('#status').textContent=list.length?list.length+' stories':'No matching stories found.';loadAds()}
 async function load(){if(!client){$('#status').textContent='Supabase is not configured.';return}const {data,error}=await client.from('posts').select('id,title,slug,excerpt,cover_url,category_id,language,published_at,featured,categories(name)').eq('status','published').order('featured',{ascending:false}).order('published_at',{ascending:false});if(error){$('#status').textContent='Could not load the library: '+error.message;return}posts=data||[];const cats=[...new Map(posts.filter(p=>p.category_id).map(p=>[p.category_id,{id:p.category_id,name:p.categories?.name||'Other'}])).values()];$('#category').innerHTML='<option value="">All Categories</option>'+cats.map(c=>`<option value="${c.id}">${escape(c.name)}</option>`).join('');render()}

 function isSafeStaticAd(markup){return !!markup&&!/<\\s*(script|iframe|object|embed|form|video|audio)\\b|\\bon[a-z]+\\s*=|javascript:|data:text\\/html/i.test(markup)}
 async function loadAds(){
  const [{data:settingsRow,error:settingsError},{data,error}]=await Promise.all([
   client.from('cms_settings').select('settings').eq('id',1).maybeSingle(),
   client.from('ad_slots').select('slot_key,label,height_px,ad_code,enabled')
  ]);
  if(settingsError||error)return;
  if(settingsRow?.settings?.adsEnabled!==true)return;
  (data||[]).forEach(slot=>{
   if(!slot.enabled||!isSafeStaticAd(slot.ad_code))return;
   const hosts=document.querySelectorAll('[data-ad-slot="'+slot.slot_key+'"]');if(!hosts.length)return;
   hosts.forEach(host=>{
    const frame=document.createElement('iframe');frame.title=slot.label||'Advertisement';frame.loading='lazy';frame.setAttribute('sandbox','allow-popups-to-escape-sandbox');
    frame.style.cssText='width:100%;height:'+Math.min(1200,Math.max(50,Number(slot.height_px)||120))+'px;border:0';
    frame.srcdoc=slot.ad_code;host.replaceChildren(frame);host.hidden=false;
   });
  });
 }
 async function account(){if(!client)return;const {data:{session}}=await client.auth.getSession();$('#account').innerHTML=session?`<button id="signout">${escape(session.user.email)} · Sign Out</button>`:'<button id="signin">Sign In</button>';$('#signin')?.addEventListener('click',()=>{ $('#auth-title').textContent='Sign In';$('#name-label').hidden=true;$('#auth').showModal()});$('#signout')?.addEventListener('click',async()=>{await client.auth.signOut();account()})}
 let signup=false;$('#auth-toggle').addEventListener('click',()=>{signup=!signup;$('#auth-title').textContent=signup?'Create Account':'Sign In';$('#auth-submit').textContent=signup?'Sign Up':'Sign In';$('#name-label').hidden=!signup;$('#auth-toggle').textContent=signup?'Already have an account? Sign in':'Create an account'});
 $('#auth-submit').addEventListener('click',async()=>{if(!client)return;const email=$('#email').value,password=$('#password').value;let r;if(signup)r=await client.auth.signUp({email,password,options:{data:{display_name:$('#display-name').value||'Reader'}}});else r=await client.auth.signInWithPassword({email,password});$('#auth-message').textContent=r.error?.message||(signup?'Check your email to confirm your account.':'Signed in successfully.');if(!r.error&&!signup){$('#auth').close();account()}});
 $('#search').addEventListener('input',render);$('#category').addEventListener('change',render);
 if(client){client.auth.onAuthStateChange(()=>setTimeout(account,0));account();load();loadAds()}else load();
})();