function jrSmart(){
  const base=id=>'https://api.smartrecruiters.com/v1/companies/'+id+'/postings';
  return {name:'SmartRecruiters',paged:true,url:(id,o)=>base(id)+'?limit=100&offset='+o,
    list:b=>b.content,total:b=>b.totalFound,detail:(s,j)=>j.partial?base(s.slug)+'/'+j.id:null,
    read:(r,s)=>{
      const l=r.location||{};
      if(!/^[\w-]+$/.test(String(r.id||'')))throw Error('Invalid ID');
      return {id:r.id,req:r.refNumber,title:r.name,city:l.city,state:l.region,country:l.country,remote:l.remote,
        where:[l.city,l.region,/^in$/i.test(l.country)?'India':l.country].filter(Boolean).join(', '),
        listing:r.postingUrl||'https://jobs.smartrecruiters.com/'+s.slug+'/'+r.id,apply:r.applyUrl,
        latest:r.releasedDate,department:(r.department||{}).label,employment:(r.typeOfEmployment||{}).label,
        seniority:(r.experienceLevel||{}).label,
        description:Object.values((r.jobAd||{}).sections||{}).map(x=>x.text).join('\n')};
    }};
}
