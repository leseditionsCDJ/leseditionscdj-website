export async function onRequestPost({request,env}) {
  const fail = status => Response.json({success:false},{status});
  if (!env.WEB3FORMS_ACCESS_KEY) return fail(503);
  if (request.headers.get('origin') !== new URL(request.url).origin) return fail(403);
  if (+request.headers.get('content-length') > 24000) return fail(413);
  const form = await request.formData().catch(()=>null);
  if (!form || form.get('botcheck')) return fail(400);
  const data = {};
  for (const [field,limit] of Object.entries({name:100,email:254,message:4000,sujet:80})) {
    const val = form.get(field);
    if (typeof val !== 'string' || !val.trim() || val.length > limit) return fail(400);
    data[field]=val.trim();
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || /[\r\n]/.test(data.name)) return fail(400);
  const res=await fetch('https://api.web3forms.com/submit',{
    method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
    body:JSON.stringify({...data,subject:'Message du site Cap Découvertes Jeunesse',access_key:env.WEB3FORMS_ACCESS_KEY})
  });
  return res.ok && (await res.json()).success ? Response.json({success:true}) : fail(502);
}
