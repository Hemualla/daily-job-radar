function jrGreenhouse(){
  const base=id=>'https://boards-api.greenhouse.io/v1/boards/'+id+'/jobs';
  return {name:'Greenhouse',url:id=>base(id)+'?content=true',list:b=>b.jobs,
    detail:(s,j)=>!j.original && /^\d+$/.test(j.id)?base(s.slug)+'/'+j.id:null,
    read:r=>({id:r.id,req:r.requisition_id,title:r.title,where:(r.location||{}).name,
      department:(r.departments||[]).map(x=>x.name).join(', '),description:r.content,
      listing:r.absolute_url,original:r.first_published,modified:r.updated_at,deadline:r.application_deadline,
      skip:r.internal_job_id===null})};
}
