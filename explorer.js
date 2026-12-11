const projects=JSON.parse(document.querySelector('#project-data').textContent);
const form=document.querySelector('#filter'), status=document.querySelector('#status'), results=document.querySelector('#results'), matches=document.querySelector('#matches'), select=form.elements.language;
const valid=value=>['All','TypeScript','Python'].includes(value);
function show(language){
 const found=projects.filter(p=>language==='All'||p.language===language); matches.replaceChildren();
 for(const p of found){const li=document.createElement('li'), a=document.createElement('a');a.href='/projects/'+encodeURIComponent(p.slug)+'/';a.textContent=p.title;li.append(a);matches.append(li);}
 status.textContent=found.length?`${found.length} matching projects.`:'No projects match.'; select.value=language; form.hidden=true;results.hidden=false;
}
function restore(){const value=new URL(location.href).searchParams.get('language');if(valid(value)){show(value);}else{form.hidden=false;results.hidden=true;status.textContent='';}}
form.addEventListener('submit',async event=>{event.preventDefault();const language=select.value;const button=form.querySelector('button');button.disabled=true;status.textContent='Loading…';try{const response=await fetch('https://api.oq-134b.site/validate-inputs',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({inputs:{language}})});if(!response.ok)throw new Error('HTTP error');const data=await response.json();const returned=data.inputs?.language;if(!valid(returned))throw new Error('Invalid response');history.pushState({},'',`?language=${encodeURIComponent(returned)}`);show(returned);document.querySelector('#result-title').focus();}catch{status.textContent='Request failed. Submit again to retry.';}finally{button.disabled=false;}});
document.querySelector('#back').addEventListener('click',()=>{history.pushState({},'',location.pathname);restore();select.focus();});window.addEventListener('popstate',restore);document.querySelector('#app').hidden=false;restore();
