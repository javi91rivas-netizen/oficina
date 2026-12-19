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
  root.SocialHQ={validatePost,canTransition,LIMITS};
})(typeof window!=='undefined'?window:globalThis);
