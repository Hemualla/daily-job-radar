function jrLever(){
  return {name:'Lever',paged:true,url:(id,o)=>'https://api.lever.co/v0/postings/'+id+'?mode=json&limit=100&skip='+o,
    list:b=>b,read:r=>{
      const c=r.categories||{}, pay=r.salaryRange||{};
      return {id:r.id,title:r.text,department:c.department||c.team,employment:c.commitment,
        where:[...new Set([c.location,...(c.allLocations||[]),r.country==='IN'?'India':r.country].filter(Boolean))].join(' / '),
        country:r.country,mode:r.workplaceType,remote:r.workplaceType?r.workplaceType==='remote':null,
        listing:r.hostedUrl,apply:r.applyUrl,created:r.createdAt,min:pay.min,max:pay.max,currency:pay.currency,period:pay.interval,
        description:[r.descriptionPlain||r.description,...(r.lists||[]).map(x=>[x.text,x.content].join('\n')),r.additionalPlain||r.additional].filter(Boolean).join('\n')};
    }};
}
