// Pure validation and state rules for SOCIAL HQ. No network or publishing side effects.
(function(root){
  const LIMITS={Instagram:2200,TikTok:2200,YouTube:5000,'Multicanal':2200};
  function validatePost(post){
    const errors=[];
    if(!String(post.title||'').trim()) errors.push('El título es obligatorio.');
    if(!Object.prototype.hasOwnProperty.call(LIMITS,post.platform)) errors.push('Canal no reconocido.');
    const limit=LIMITS[post.platform]||0;
    if(String(post.copy||'').length>limit) errors.push('El texto supera el límite local de '+limit+' caracteres para '+post.platform+'.');
    if(post.asset){try{const u=new URL(post.asset);if(u.protocol!=='https:')errors.push('El enlace del activo debe usar HTTPS.')}catch{errors.push('El enlace del activo no es una URL válida.')}} 
    if(post.date && Number.isNaN(Date.parse(post.date))) errors.push('La fecha prevista no es válida.');
    return errors;
  }
  const TRANSITIONS={draft:['approval'],approval:['approved','rejected'],approved:['scheduled'],rejected:['approval'],scheduled:['published','failed'],failed:['scheduled']};
  function canTransition(from,to){return (TRANSITIONS[from]||[]).includes(to)}
  function mergeBackup(currentItems, raw){
    let payload;
    try { payload = typeof raw === 'string' ? JSON.parse(raw) : raw; }
    catch { throw new Error('El archivo de copia no contiene JSON válido.'); }
    if (!payload || !Array.isArray(payload.items)) throw new Error('La copia debe contener una lista items.');
    const known = new Set(currentItems.map(x => String(x.id)));
    // Import must not assert external publication; only the UI's explicit CEO-confirmed action may do that.
    const allowed = new Set(['draft','approval','approved','scheduled','rejected','failed']);
    const imported = [];
    let skipped = 0;
    for (const item of payload.items) {
      if (!item || item.id == null || !String(item.title || '').trim() ||
          !Object.prototype.hasOwnProperty.call(LIMITS,item.platform) ||
          !allowed.has(item.status) || known.has(String(item.id)) ||
          validatePost(item).length > 0 ||
          (item.status === 'scheduled' && !item.date)) { skipped++; continue; }
      const safe = {};
      for (const key of ['id','title','platform','date','copy','asset','status','created','updated','lastError']) {
        if (item[key] !== undefined) safe[key] = item[key];
      }
      imported.push(safe);
      known.add(String(item.id));
    }
    return { items: currentItems.concat(imported), imported: imported.length, skipped };
  }
  root.SocialHQ={validatePost,canTransition,mergeBackup,LIMITS};
})(typeof window!=='undefined'?window:globalThis);
