class GithubRepos extends HTMLElement {
 static get observedAttributes() { return ['sort']; }
 constructor() {
  super(); this.attachShadow({mode:'open'}); this.repos=[];
  this.shadowRoot.innerHTML = `<style>:host{display:block;color:var(--text-color)} ul{padding-left:1.5rem} a{color:var(--link-color)} button{font:inherit} :focus-visible{outline:3px solid var(--link-color);outline-offset:3px}</style><p role="status"></p><button type="button">Load repositories / retry</button><ul></ul>`;
  this.status=this.shadowRoot.querySelector('p'); this.button=this.shadowRoot.querySelector('button'); this.list=this.shadowRoot.querySelector('ul');
  this.button.addEventListener('click',()=>this.load());
 }
 connectedCallback(){this.load();}
 attributeChangedCallback(){if(this.list)this.render();}
 async load(){
  this.button.disabled=true; this.status.textContent='Loading repositories…'; this.list.replaceChildren(); this.repos=[];
  try {
   const response=await fetch('https://api.github.com/users/kenia-roman/repos?per_page=100');
   if(!response.ok) throw new Error(`HTTP ${response.status}`);
   const data=await response.json(); if(!Array.isArray(data)) throw new Error('Unexpected response');
   this.repos=data.filter(repo=>repo && typeof repo.name==='string'); this.render(); this.status.textContent=`Loaded ${this.repos.length} public repositories.`;
  } catch(error){this.status.textContent='Could not load repositories. Please retry or use the direct GitHub link.';}
  finally{this.button.disabled=false;}
 }
 render(){
  const sorted=[...this.repos].sort((a,b)=>this.getAttribute('sort')==='stars' ? b.stargazers_count-a.stargazers_count : Date.parse(b.updated_at)-Date.parse(a.updated_at));
  this.list.replaceChildren();
  for(const repo of sorted){const li=document.createElement('li'); const a=document.createElement('a'); a.href='https://github.com/kenia-roman/'+encodeURIComponent(repo.name); a.textContent=repo.name; li.append(a,document.createTextNode(` — ${repo.language || 'Language not specified'} · ${repo.stargazers_count ?? 0} stars. ${repo.description || ''}`)); this.list.append(li);}
 }
}
customElements.define('github-repos',GithubRepos);
const control=document.querySelector('#repo-sort'); const widget=document.querySelector('github-repos');
try{const saved=localStorage.getItem('repo-sort'); if(['updated','stars'].includes(saved))control.value=saved;}catch{}
widget.setAttribute('sort',control.value); document.querySelector('#sort-label').hidden=false;
control.addEventListener('change',()=>{widget.setAttribute('sort',control.value);try{localStorage.setItem('repo-sort',control.value);}catch{}});
