function jrAshby(){
  return {name:'Ashby',url:id=>'https://api.ashbyhq.com/posting-api/job-board/'+id+'?includeCompensation=true',
    list:b=>b.jobs,read:r=>{
      const addr=(r.address||{}).postalAddress||r.address||{};
      const salary=((r.compensation||{}).summaryComponents||[]).find(x=>x.compensationType==='Salary')||{};
      return {id:r.id||jrLink(r.jobUrl||r.applyUrl).split('?')[0],title:r.title,skip:r.isListed===false,
        where:[r.location,addr.addressCountry,...(r.secondaryLocations||[]).map(x=>x.location)].filter(Boolean).join(' / '),
        country:addr.addressCountry,city:addr.addressLocality,state:addr.addressRegion,mode:r.workplaceType,
        remote:r.isRemote,description:r.descriptionPlain||r.descriptionHtml,department:r.department,
        listing:r.jobUrl,apply:r.applyUrl,employment:r.employmentType,latest:r.publishedAt,
        min:salary.minValue,max:salary.maxValue,currency:salary.currencyCode,period:salary.interval};
    }};
}
