// Personal search only. No account, profile, contact lookup or redirect resolution.
function jrFreeHire(){
  return {name:'FreeHire',paged:true,url:(_,o)=>JR_PERSONAL+'?countries=IN&sort=posted_at&order=desc&description_format=text&limit=100&offset='+o,
    list:b=>{
      const m=b.meta||{};
      if([m.ignored_params,m.ignored_values].some(x=>x&&Object.keys(x).length))throw Error('Rejected filter');
      return b.data;
    },total:b=>(b.meta||{}).total,read:r=>{
      const info=r.enrichment||{}, india=(r.countries||[]).some(c=>/^in$/i.test(c));
      if(!r.company||!india)throw Error('Country or company missing');
      return {id:r.public_slug,company:r.company,title:r.title,where:[r.location,'India'].filter(Boolean).join(' / '),
        country:'IN',mode:r.work_mode,remote:r.work_mode?r.work_mode==='remote':null,apply:r.apply_url||r.url,
        listing:'https://freehire.me/jobs/'+encodeURIComponent(r.public_slug),reported:r.posted_at,modified:r.updated_at,
        description:r.description,employment:r.employment_type||info.employment_type,seniority:info.seniority,
        experience:info.experience_years_min,min:info.salary_min,max:info.salary_max,currency:info.salary_currency,
        period:info.salary_period,closed:!!r.closed_at,external:r.external_id,provider:r.source};
    }};
}
