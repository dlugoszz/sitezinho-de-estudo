window.BibliotecaMedica = (() => {
  let selecionado = 'anatomia';
  const $ = id => document.getElementById(id);
  const safe = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const grupoNome = g => ({basico:'Ciclo básico',clinico:'Ciclo clínico',transversal:'Formação transversal'}[g] || g);
  function render(){
    if (!$('listaBiblioteca')) return;
    const q = ($('filtroBiblioteca').value || '').toLocaleLowerCase('pt-BR');
    const grupo = $('grupoBiblioteca').value;
    const items = BIBLIOTECA_MEDICA.filter(x => (grupo==='todos'||x.grupo===grupo) && (!q || [x.nome,x.intro,...x.livros,...x.fundamentos.flat()].join(' ').toLocaleLowerCase('pt-BR').includes(q)));
    $('listaBiblioteca').innerHTML = items.map(x=>`<button class="library-card ${x.id===selecionado?'selected':''}" data-lib="${x.id}"><span class="library-emoji">${x.emoji}</span><span><strong>${safe(x.nome)}</strong><small>${grupoNome(x.grupo)} · ${x.fundamentos.length} blocos</small></span><span class="library-arrow">›</span></button>`).join('') || '<div class="empty-state">Nenhuma disciplina encontrada.</div>';
    $('listaBiblioteca').querySelectorAll('[data-lib]').forEach(b=>b.addEventListener('click',()=>{selecionado=b.dataset.lib;render();renderDetalhe();}));
    if (!items.some(x=>x.id===selecionado)) selecionado=items[0]?.id || null;
    renderDetalhe();
  }
  function renderDetalhe(){
    const x=BIBLIOTECA_MEDICA.find(i=>i.id===selecionado); if(!x){$('detalheBiblioteca').innerHTML='<div class="empty-state">Selecione uma disciplina.</div>';return;}
    $('detalheBiblioteca').innerHTML=`<div class="detail-top"><span class="detail-emoji">${x.emoji}</span><div><span class="eyebrow">${grupoNome(x.grupo).toUpperCase()}</span><h2>${safe(x.nome)}</h2></div></div><p class="detail-intro">${safe(x.intro)}</p><h3>O que você deve conseguir fazer</h3><ul>${x.objetivos.map(t=>`<li>${safe(t)}</li>`).join('')}</ul><h3>Fundamentos essenciais</h3><div class="foundation-list">${x.fundamentos.map((f,i)=>`<section><span class="foundation-number">${i+1}</span><div><strong>${safe(f[0])}</strong><p>${safe(f[1])}</p></div></section>`).join('')}</div><h3>Mapa mental — visão geral</h3><div class="mindmap">${x.mapa.map(m=>`<div class="mind-root">${safe(m[0])}</div><div class="mind-branches">${m[1].map(n=>`<div>${safe(n)}</div>`).join('')}</div>`).join('')}</div><h3>Bibliografia recomendada</h3><ol class="book-list">${x.livros.map(b=>`<li>${safe(b)}</li>`).join('')}</ol><div class="study-tip"><strong>Estratégia de estudo</strong><p>${safe(x.estudo)}</p></div><div class="detail-actions"><button class="secondary" id="copiarMapa">Copiar mapa mental</button><button class="primary" id="imprimirGuia">Imprimir guia / PDF</button></div>`;
    $('copiarMapa').onclick=()=>{const text=x.nome+'\n'+x.mapa.map(m=>m[0]+'\n'+m[1].map(n=>'  • '+n).join('\n')).join('\n');navigator.clipboard?.writeText(text).then(()=>alert('Mapa mental copiado.')).catch(()=>alert('Não foi possível copiar automaticamente.'))};
    $('imprimirGuia').onclick=()=>{const w=window.open('','_blank');if(!w)return;w.document.write('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>'+safe(x.nome)+'</title><style>body{font:16px Arial;max-width:850px;margin:36px auto;line-height:1.6;color:#222}h1,h2,h3{color:#30275d}li{margin:7px 0}.mind{border:1px solid #aaa;padding:14px}</style><h1>'+safe(x.nome)+'</h1><p>'+safe(x.intro)+'</p><h2>Fundamentos</h2>'+x.fundamentos.map(f=>'<h3>'+safe(f[0])+'</h3><p>'+safe(f[1])+'</p>').join('')+'<h2>Mapa mental</h2>'+x.mapa.map(m=>'<div class="mind"><b>'+safe(m[0])+'</b><ul>'+m[1].map(n=>'<li>'+safe(n)+'</li>').join('')+'</ul></div>').join('')+'<h2>Bibliografia</h2><ul>'+x.livros.map(b=>'<li>'+safe(b)+'</li>').join('')+'</ul><h2>Estratégia de estudo</h2><p>'+safe(x.estudo)+'</p></html>');w.document.close();w.print();};
  }
  document.addEventListener('DOMContentLoaded',()=>{if($('filtroBiblioteca')){$('filtroBiblioteca').addEventListener('input',render);$('grupoBiblioteca').addEventListener('change',render);}});
  return {render};
})();
