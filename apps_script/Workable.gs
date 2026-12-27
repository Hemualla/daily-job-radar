function jrWorkable(){
  return {name:'Workable',url:id=>'https://apply.workable.com/api/v1/widget/accounts/'+id+'?details=true',
    list:b=>b.jobs,read:r=>({id:r.shortcode,req:r.code,title:r.title,
      where:[r.city,r.state,r.country,...(r.locations||[]).map(x=>[x.city,x.country].filter(Boolean).join(', '))].filter(Boolean).join(' / '),
      city:r.city,state:r.state,country:r.country,remote:r.telecommuting,listing:r.url||r.shortlink,
      apply:r.application_url,description:r.description,employment:r.employment_type,department:r.department,
      experience:r.experience,education:r.education,calendar:r.published_on,created:r.created_at})};
}
