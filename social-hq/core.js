// Pure validation and state rules for SOCIAL HQ. No network or publishing side effects.
(function(root){
  const LIMITS={Instagram:2200,TikTok:2200,YouTube:5000,'Multicanal':2200};
  const STATUSES=new Set(['draft','approval','approved','rejected','scheduled','published','failed']);
  function validatePost(post){
    const errors=[];
    if(!String(post.title||'').trim()) errors.push('El título es obligatorio.');
    if(!Object.prototype.hasOwnProperty.call(LIMITS,post.platform)) errors.push('Canal no reconocido.');
    const limit=LIMITS[post.platform]||0;
    if(String(post.copy||'').length>limit) errors.push('El texto supera el límite local de '+limit+' caracteres para '+post.platform+'.');
    if(post.asset){try{const u=new URL(post.asset);if(u.protocol!=='https:')errors.push('El enlace del activo debe usar HTTPS.')}catch{errors.push('El enlace del activo no es una URL válida.')}} 
    if(post.date && Number.isNaN(Date.parse(post.date))) errors.push('La fecha prevista no es válida.');
    if(post.status && !STATUSES.has(post.status)) errors.push('Estado editorial no reconocido.');
    if(post.status==='scheduled' && !post.date) errors.push('Una publicación programada necesita fecha y hora.');
    return errors;
  }
  const TRANSITIONS={draft:['approval'],approval:['approved','rejected'],approved:['scheduled'],rejected:['approval'],scheduled:['published','failed'],failed:['scheduled']};
  function canTransition(from,to){return (TRANSITIONS[from]||[]).includes(to)}
  function transitionPost(post,to,options={}){
    if(!post || !canTransition(post.status,to)) throw new Error('Transición editorial no permitida: '+String(post?.status)+' → '+String(to)+'.');
    if(to==='scheduled' && (!post.date || Number.isNaN(Date.parse(post.date)))) throw new Error('No se puede programar sin una fecha válida.');
    if(to==='published' && options.externalConfirmation!==true) throw new Error('El estado published requiere confirmación externa verificable.');
    if(to==='published' && !String(options.platformPostId||'').trim()) throw new Error('El estado published requiere el ID devuelto por la plataforma.');
    const next={...post,status:to,updated:options.now||new Date().toISOString()};
    if(to==='published') next.platformPostId=String(options.platformPostId).trim();
    if(to==='failed') next.lastError=String(options.error||'Fallo registrado; requiere revisión.');
    if(to==='scheduled' && post.status==='failed') next.lastError=null;
    return next;
  }
  function mergeBackup(currentItems, raw){
    let payload;
    try { payload = typeof raw === 'string' ? JSON.parse(raw) : raw; }
    catch { throw new Error('El archivo de copia no contiene JSON válido.'); }
    if (!payload || !Array.isArray(payload.items)) throw new Error('La copia debe contener una lista items.');
    const known = new Set(currentItems.map(x => String(x.id)));
    const allowed = new Set(['draft','rejected']);
    const imported = [];
    let skipped = 0;
    for (const item of payload.items) {
      if (!item || item.id == null || !String(item.title || '').trim() ||
          !Object.prototype.hasOwnProperty.call(LIMITS,item.platform) ||
          !allowed.has(item.status) || known.has(String(item.id)) ||
          validatePost(item).length > 0) { skipped++; continue; }
      const safe = {};
      for (const key of ['id','title','platform','date','copy','asset','status','created','updated','lastError']) {
        if (item[key] !== undefined) safe[key] = item[key];
      }
      imported.push(safe);
      known.add(String(item.id));
    }
    return { items: currentItems.concat(imported), imported: imported.length, skipped };
  }
  root.SocialHQ={validatePost,canTransition,transitionPost,mergeBackup,LIMITS};
})(typeof window!=='undefined'?window:globalThis);
