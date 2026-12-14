(() => {
  let dados, disciplinaAtual=null, fichaAtual=null, timerSalvamento=null, backupPendente=null;
  const $=id=>document.getElementById(id);
  const telaIds=["telaInicio","telaFavoritos","telaBiblioteca","telaBusca","telaBackup","telaConfiguracoes","telaSobre","telaDisciplina","telaEditor","telaFlashcards","telaQuestoes","telaPlanejamento","telaFoco"];
  const nomes={inicio:"Visão geral",favoritos:"Favoritos",biblioteca:"Biblioteca médica",busca:"Pesquisar",backup:"Backup",configuracoes:"Configurações",sobre:"Sobre",flashcards:"Flashcards",questoes:"Questões",planejamento:"Planejamento",foco:"Modo foco"};
  const tipoNome={doenca:"Doença/condição",farmaco:"Fármaco",aula:"Aula/resumo",livre:"Ficha livre",caso:"Caso clínico"};
  const statusNome={estudando:"Estudando",revisar:"Revisar",dominado:"Dominado"};
  const esc=EditorMedico.escape;
  function toast(msg){const t=$("notificacao");t.textContent=msg;t.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove("show"),2600);}
  async function persistir(){await BancoMedico.gravar(dados);$("estadoArmazenamento").textContent="Salvamento local ativo";}
  function ciclo(id){return dados.ciclos.find(x=>x.id===id);}
  function disc(id){return dados.disciplinas.find(x=>x.id===id);}
  function fichasDaDisc(id){return dados.fichas.filter(f=>f.disciplinaId===id);}
  function abrirTela(id){telaIds.forEach(x=>$(x).classList.toggle("hidden",x!=="tela"+id.charAt(0).toUpperCase()+id.slice(1)));document.querySelectorAll(".nav-button").forEach(b=>b.classList.toggle("active",b.dataset.view===id));$("breadcrumb").textContent=nomes[id]||"Estudos";if(id==="inicio")renderInicio();if(id==="favoritos")renderFavoritos();if(id==="biblioteca")BibliotecaMedica.render();if(id==="busca"){renderBusca();$("buscaCiclo").focus();}if(id==="backup"){}if(id==="configuracoes")carregarConfig();$("sidebar").classList.remove("open");}
  function renderCiclos(){
    const el=$("listaCiclos");el.innerHTML="";
    dados.ciclos.filter(c=>!c.arquivado).sort((a,b)=>a.ordem-b.ordem).forEach(c=>{
      const grupo=document.createElement("div");grupo.className="cycle-group";
      const btn=document.createElement("button");btn.className="cycle-title";btn.innerHTML=`<span>${esc(c.icone||"📚")}</span><span>${esc(c.nome)}</span><span class="chevron">⌄</span>`;
      const itens=document.createElement("div");itens.className="cycle-items";
      dados.disciplinas.filter(d=>d.cicloId===c.id&&!d.arquivado).sort((a,b)=>a.ordem-b.ordem).forEach(d=>{const b=document.createElement("button");b.className="discipline-link"+(disciplinaAtual===d.id?" selected":"");b.textContent=d.nome;b.onclick=()=>abrirDisciplina(d.id);itens.appendChild(b);});
      btn.onclick=()=>itens.classList.toggle("hidden");grupo.append(btn,itens);el.appendChild(grupo);
    });
  }
  function renderInicio(){
    $("totalDisciplinas").textContent=dados.disciplinas.filter(d=>!d.arquivado).length;
    $("totalTemas").textContent=dados.fichas.length;
    $("totalDominados").textContent=dados.fichas.filter(f=>f.status==="dominado").length;
    $("totalFavoritos").textContent=dados.fichas.filter(f=>f.favorito).length;
    $("painelCiclos").innerHTML="";
    dados.ciclos.filter(c=>!c.arquivado).sort((a,b)=>a.ordem-b.ordem).forEach(c=>{
      const ds=dados.disciplinas.filter(d=>d.cicloId===c.id&&!d.arquivado), ids=ds.map(d=>d.id), fs=dados.fichas.filter(f=>ids.includes(f.disciplinaId)), pct=fs.length?Math.round(fs.filter(f=>f.status==="dominado").length/fs.length*100):0;
      const card=document.createElement("article");card.className="cycle-card";card.innerHTML=`<div class="cycle-card-top"><span class="cycle-emoji">${esc(c.icone||"📚")}</span><span class="muted">→</span></div><strong>${esc(c.nome)}</strong><small>${ds.length} disciplinas · ${fs.length} fichas</small><div class="progress-track"><span style="width:${pct}%"></span></div><small>${pct}% dominado</small>`;
      card.onclick=()=>abrirDisciplina(ds[0]?.id);$("painelCiclos").appendChild(card);
    });
    const recentes=[...dados.fichas].sort((a,b)=>b.atualizadoEm.localeCompare(a.atualizadoEm)).slice(0,5);$("ultimasFichas").innerHTML="";
    if(!recentes.length){$("ultimasFichas").innerHTML='<div class="empty-state">Suas fichas recentes aparecerão aqui.</div>';return;}
    recentes.forEach(f=>$("ultimasFichas").appendChild(itemFicha(f,true)));
  }
  function itemFicha(f,linha=false){
    const d=disc(f.disciplinaId),el=document.createElement(linha?"div":"article");el.className=linha?"recent-item":"topic-card";
    el.innerHTML=`<span class="item-icon">${f.tipo==="farmaco"?"⚕":f.tipo==="caso"?"▣":"▤"}</span><div class="item-main"><strong>${esc(f.titulo||"Sem título")}</strong><small>${esc(d?.nome||"Sem disciplina")} · ${tipoNome[f.tipo]||"Ficha"}</small></div><span class="pill ${f.status}">${statusNome[f.status]||"Estudando"}</span><button class="star ${f.favorito?"on":""}" title="Alternar favorito">${f.favorito?"★":"☆"}</button>`;
    el.querySelector(".item-main").onclick=()=>editarFicha(f.id);el.querySelector(".star").onclick=e=>{e.stopPropagation();f.favorito=!f.favorito;persistir().then(()=>{renderInicio();if(!$("telaFavoritos").classList.contains("hidden"))renderFavoritos();});};if(linha)el.onclick=e=>{if(!e.target.closest(".star"))editarFicha(f.id);};else el.querySelector(".item-main").style.cursor="pointer";
    return el;
  }
  function renderFavoritos(){const el=$("listaFavoritos");el.innerHTML="";const fs=dados.fichas.filter(f=>f.favorito);if(!fs.length)el.innerHTML='<div class="empty-state">Você ainda não marcou fichas como favoritas.</div>';fs.forEach(f=>el.appendChild(itemFicha(f)));}
  function abrirDisciplina(id){
    const d=disc(id);if(!d)return;disciplinaAtual=id;renderCiclos();$("telaInicio").classList.add("hidden");telaIds.filter(x=>x!=="telaDisciplina").forEach(x=>$(x).classList.add("hidden"));$("telaDisciplina").classList.remove("hidden");$("breadcrumb").textContent=d.nome;$("nomeDisciplinaPagina").textContent=d.nome;$("descricaoDisciplinaPagina").textContent=d.descricao||"Organize suas fichas e acompanhe o que já estudou.";
    const fs=fichasDaDisc(id),pct=fs.length?Math.round(fs.filter(f=>f.status==="dominado").length/fs.length*100):0;$("progressoDisciplinaTexto").textContent=`${pct}% dominado · ${fs.length} fichas`;$("progressoDisciplinaBarra").style.width=pct+"%";renderTemas();
  }
  function renderTemas(){
    let fs=fichasDaDisc(disciplinaAtual);const st=$("filtroStatus").value,tp=$("filtroTipo").value,ord=$("ordenarTemas").value;if(st)fs=fs.filter(f=>f.status===st);if(tp)fs=fs.filter(f=>f.tipo===tp);if(ord==="titulo")fs.sort((a,b)=>a.titulo.localeCompare(b.titulo));else if(ord==="status")fs.sort((a,b)=>a.status.localeCompare(b.status));else fs.sort((a,b)=>b.atualizadoEm.localeCompare(a.atualizadoEm));
    const el=$("listaTemas");el.innerHTML="";if(!fs.length){el.innerHTML='<div class="empty-state">Nenhuma ficha encontrada. Crie sua primeira ficha para esta disciplina.</div>';return;}fs.forEach(f=>el.appendChild(itemFicha(f)));
  }
  function preencherDisciplinas(selected){$("campoDisciplina").innerHTML="";dados.ciclos.filter(c=>!c.arquivado).forEach(c=>{const og=document.createElement("optgroup");og.label=c.nome;dados.disciplinas.filter(d=>d.cicloId===c.id&&!d.arquivado).forEach(d=>{const op=document.createElement("option");op.value=d.id;op.textContent=d.nome;og.appendChild(op);});$("campoDisciplina").appendChild(og);});if(selected)$("campoDisciplina").value=selected;}
  function renderCampos(tipo,existentes={}){
    const el=$("camposFicha");el.innerHTML="";(EditorMedico.campos[tipo]||[]).forEach((nome,i)=>{const id="campoEstruturado"+i,l=document.createElement("label");l.textContent=nome;const inp=document.createElement("textarea");inp.rows=2;inp.dataset.campo=nome;inp.placeholder=`Anote: ${nome.toLowerCase()}`;inp.value=existentes[nome]||"";l.appendChild(inp);el.appendChild(l);});
  }
  function valoresCampos(){const o={};$("camposFicha").querySelectorAll("[data-campo]").forEach(x=>{if(x.value.trim())o[x.dataset.campo]=x.value.trim();});return o;}
  function novoRascunho(){
    fichaAtual=null;const alvo=disciplinaAtual||dados.disciplinas.find(d=>!d.arquivado)?.id;preencherDisciplinas(alvo);$("campoTitulo").value="";$("campoTipo").value="livre";$("campoStatus").value="estudando";$("campoTags").value="";$("campoConteudo").value="";renderCampos("livre");$("favoritarFicha").textContent="☆";$("estadoFicha").textContent="Nova ficha";atualizarPreview();abrirEditorTela();
  }
  function editarFicha(id){
    const f=dados.fichas.find(x=>x.id===id);if(!f)return;fichaAtual=id;preencherDisciplinas(f.disciplinaId);$("campoTitulo").value=f.titulo;$("campoTipo").value=f.tipo;$("campoStatus").value=f.status;$("campoTags").value=(f.tags||[]).join(", ");$("campoConteudo").value=f.conteudo||"";renderCampos(f.tipo,f.campos||{});$("favoritarFicha").textContent=f.favorito?"★":"☆";$("estadoFicha").textContent="Salvo";atualizarPreview();abrirEditorTela();
  }
  function abrirEditorTela(){telaIds.forEach(x=>$(x).classList.add("hidden"));$("telaEditor").classList.remove("hidden");$("breadcrumb").textContent=fichaAtual?"Editar ficha":"Nova ficha";$("campoTitulo").focus();}
  function atualizarPreview(){$("previaConteudo").innerHTML=EditorMedico.render($("campoConteudo").value);}
  function coletarFicha(){
    return {titulo:$("campoTitulo").value.trim()||"Ficha sem título",tipo:$("campoTipo").value,status:$("campoStatus").value,disciplinaId:$("campoDisciplina").value,conteudo:$("campoConteudo").value,tags:$("campoTags").value.split(",").map(x=>x.trim()).filter(Boolean),campos:valoresCampos()};
  }
  async function salvarFicha(silencioso=false){
    const x=coletarFicha();if(!x.disciplinaId){toast("Crie uma disciplina antes de salvar uma ficha.");return;}
    const agora=BancoMedico.agora();
    if(fichaAtual){const f=dados.fichas.find(f=>f.id===fichaAtual);if(f){if(f.titulo!==x.titulo||f.conteudo!==x.conteudo){f.historico=f.historico||[];f.historico.push({titulo:f.titulo,conteudo:f.conteudo,data:f.atualizadoEm});f.historico=f.historico.slice(-10);}Object.assign(f,x,{atualizadoEm:agora});}}
    else{const f={id:BancoMedico.novoId(),...x,favorito:false,criadoEm:agora,atualizadoEm:agora,historico:[]};dados.fichas.push(f);fichaAtual=f.id;}
    await persistir();$("estadoFicha").textContent="Salvo automaticamente";if(!silencioso)toast("Ficha salva.");renderCiclos();
  }
  function agendarAutoSave(){if(!fichaAtual)return;$("estadoFicha").textContent="Salvando...";clearTimeout(timerSalvamento);timerSalvamento=setTimeout(()=>salvarFicha(true),700);}
  function renderBusca(){
    const q=$("buscaCiclo").value.toLowerCase().trim(),tp=$("buscaTipo").value,st=$("buscaStatus").value;
    const fs=dados.fichas.filter(f=>{const hay=[f.titulo,f.conteudo,(f.tags||[]).join(" "),JSON.stringify(f.campos||{})].join(" ").toLowerCase();return(!q||hay.includes(q))&&(!tp||f.tipo===tp)&&(!st||f.status===st);});
    $("resumoBusca").textContent=`${fs.length} ficha(s) encontrada(s)`;$("resultadosBusca").innerHTML="";if(!fs.length)$("resultadosBusca").innerHTML='<div class="empty-state">Nenhum resultado. Tente outros termos ou filtros.</div>';fs.forEach(f=>$("resultadosBusca").appendChild(itemFicha(f)));
  }
  function modal(titulo,html,acaoTexto,acao){
    $("conteudoModal").innerHTML=`<h2>${titulo}</h2>${html}<div class="modal-actions"><button class="secondary" id="cancelarModal">Cancelar</button><button class="primary" id="confirmarModal">${acaoTexto||"Salvar"}</button></div>`;
    const m=$("modalGeral");m.showModal();$("cancelarModal").onclick=()=>m.close();$("confirmarModal").onclick=async()=>{const ok=await acao();if(ok!==false)m.close();};
  }
  function adicionarCiclo(){
    modal("Criar ciclo",'<label>Nome do ciclo<input id="modalNome" maxlength="70" placeholder="Ex.: Ciclo de revisão"></label><label>Ícone (opcional)<input id="modalIcone" maxlength="4" value="📚"></label>',"Criar",async()=>{const nome=$("modalNome").value.trim();if(!nome){toast("Informe um nome.");return false;}dados.ciclos.push({id:BancoMedico.novoId(),nome,icone:$("modalIcone").value||"📚",ordem:dados.ciclos.length,arquivado:false});await persistir();renderCiclos();renderInicio();toast("Ciclo criado.");});
  }
  function gerenciarDisciplina(){
    const d=disc(disciplinaAtual);if(!d)return;
    modal("Gerenciar disciplina",`<label>Nome<input id="modalNome" value="${esc(d.nome)}"></label><label>Descrição<input id="modalDesc" value="${esc(d.descricao||"")}"></label><label>Mover para ciclo<select id="modalCiclo">${dados.ciclos.filter(c=>!c.arquivado).map(c=>`<option value="${c.id}" ${c.id===d.cicloId?"selected":""}>${esc(c.nome)}</option>`).join("")}</select></label><div class="modal-actions"><button class="secondary" id="arquivarDisc">Arquivar</button><button class="secondary" id="excluirDisc">Excluir</button></div>`,"Salvar",async()=>{d.nome=$("modalNome").value.trim()||d.nome;d.descricao=$("modalDesc").value;d.cicloId=$("modalCiclo").value;await persistir();abrirDisciplina(d.id);toast("Disciplina atualizada.");});
    $("arquivarDisc").onclick=async()=>{if(confirm("Arquivar esta disciplina? As fichas serão mantidas.")){d.arquivado=true;await persistir();$("modalGeral").close();abrirTela("inicio");renderCiclos();toast("Disciplina arquivada.");}};
    $("excluirDisc").onclick=async()=>{if(confirm("Excluir a disciplina e as fichas dela? Esta ação não pode ser desfeita.")){dados.disciplinas=dados.disciplinas.filter(x=>x.id!==d.id);dados.fichas=dados.fichas.filter(f=>f.disciplinaId!==d.id);await persistir();$("modalGeral").close();abrirTela("inicio");renderCiclos();toast("Disciplina excluída.");}};
  }
  function adicionarDisciplina(){
    const cicloId=prompt("ID do ciclo? Para escolher pelo nome, use a lista na tela inicial e clique em Novo tema não é o caminho ideal.");
    if(cicloId)toast("Para criar disciplinas, use o menu de gerenciamento de um ciclo.");
  }
  function novaDisciplinaParaCiclo(c){
    modal("Adicionar disciplina",'<label>Nome da disciplina<input id="modalNome" placeholder="Ex.: Neuroanatomia"></label><label>Descrição (opcional)<input id="modalDesc"></label>',"Adicionar",async()=>{const nome=$("modalNome").value.trim();if(!nome){toast("Informe um nome.");return false;}dados.disciplinas.push({id:BancoMedico.novoId(),cicloId:c.id,nome,descricao:$("modalDesc").value,ordem:dados.disciplinas.length,arquivado:false});await persistir();renderCiclos();renderInicio();toast("Disciplina adicionada.");});
  }
  function gerenciarCiclo(c){
    modal("Gerenciar ciclo",`<label>Nome<input id="modalNome" value="${esc(c.nome)}"></label><label>Ícone<input id="modalIcone" value="${esc(c.icone||"📚")}"></label><div class="modal-actions"><button class="secondary" id="novaDisc">＋ Disciplina</button><button class="secondary" id="arquivarCiclo">Arquivar ciclo</button></div>`,"Salvar",async()=>{c.nome=$("modalNome").value.trim()||c.nome;c.icone=$("modalIcone").value||"📚";await persistir();renderCiclos();renderInicio();toast("Ciclo atualizado.");});
    $("novaDisc").onclick=()=>{const nome=$("modalNome").value.trim();if(nome)c.nome=nome;novaDisciplinaParaCiclo(c);};
    $("arquivarCiclo").onclick=async()=>{if(confirm("Arquivar ciclo e manter suas disciplinas e fichas?")){c.arquivado=true;await persistir();$("modalGeral").close();renderCiclos();renderInicio();toast("Ciclo arquivado.");}};
  }
  function imprimir(){const html=$("previaConteudo").innerHTML,title=esc($("campoTitulo").value);const w=window.open("","_blank");if(!w){toast("Permita pop-ups para imprimir.");return;}w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><style>body{font:16px Arial;max-width:850px;margin:40px auto;line-height:1.65;color:#222}h1{font-size:25px}blockquote{border-left:3px solid #777;padding-left:12px;color:#555}pre{background:#eee;padding:12px;white-space:pre-wrap}</style></head><body><h1>${title}</h1>${html}</body></html>`);w.document.close();w.focus();w.print();}
  function carregarConfig(){$("configTema").value=dados.config?.tema||"claro";$("configFonte").value=dados.config?.fonte||"16";}
  function aplicarConfig(){const tema=dados.config?.tema||"claro";document.body.classList.toggle("dark",tema==="escuro"||(tema==="sistema"&&matchMedia("(prefers-color-scheme: dark)").matches));document.documentElement.style.setProperty("--tamanho",(dados.config?.fonte||"16")+"px");}
  function exportar(){const pacote=JSON.parse(BancoMedico.exportar());try{pacote.ferramentasAprendizagem=JSON.parse(localStorage.getItem("scm_learning_tools_v2")||"null");}catch{}const blob=new Blob([JSON.stringify(pacote,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="backup-segundo-cerebro-medico-"+new Date().toISOString().slice(0,10)+".json";a.click();URL.revokeObjectURL(url);toast("Backup exportado.");}
  async function importar(){if(!backupPendente)return;if(!confirm("Isso substituirá todos os dados atuais. Deseja continuar?"))return;try{const d=JSON.parse(await backupPendente.text());if(d.ferramentasAprendizagem)localStorage.setItem("scm_learning_tools_v2",JSON.stringify(d.ferramentasAprendizagem));delete d.ferramentasAprendizagem;await BancoMedico.importar(d);dados=d;backupPendente=null;$("importarBackup").disabled=true;renderCiclos();renderInicio();toast("Backup importado. Recarregue a página para atualizar as ferramentas de aprendizagem.");}catch(e){toast("Não foi possível importar: arquivo inválido.");}}
  function ligarEventos(){
    document.querySelectorAll(".nav-button").forEach(b=>b.onclick=()=>abrirTela(b.dataset.view));
    $("novoTema").onclick=$("novaFichaInicio").onclick=$("novoTemaDisciplina").onclick=novoRascunho;
    $("adicionarCiclo").onclick=$("adicionarCicloHome").onclick=adicionarCiclo;
    $("menuMobile").onclick=()=>$("sidebar").classList.toggle("open");
    $("voltarInicio").onclick=()=>abrirTela("inicio");$("voltarDisciplina").onclick=()=>disciplinaAtual?abrirDisciplina(disciplinaAtual):abrirTela("inicio");
    $("editarDisciplina").onclick=gerenciarDisciplina;
    ["filtroStatus","filtroTipo","ordenarTemas"].forEach(id=>$(id).onchange=renderTemas);
    ["buscaCiclo","buscaTipo","buscaStatus"].forEach(id=>$(id).addEventListener("input",renderBusca));
    $("campoTipo").onchange=()=>renderCampos($("campoTipo").value);
    $("campoConteudo").oninput=()=>{atualizarPreview();agendarAutoSave();};
    ["campoTitulo","campoStatus","campoTags","campoDisciplina"].forEach(id=>$(id).addEventListener("input",agendarAutoSave));
    $("camposFicha").addEventListener("input",agendarAutoSave);
    $("salvarFichaFinal").onclick=()=>salvarFicha(false);
    $("favoritarFicha").onclick=async()=>{if(!fichaAtual){await salvarFicha(true);}const f=dados.fichas.find(f=>f.id===fichaAtual);if(f){f.favorito=!f.favorito;$("favoritarFicha").textContent=f.favorito?"★":"☆";await persistir();}};
    $("imprimirFicha").onclick=imprimir;
    document.querySelectorAll("[data-format]").forEach(b=>b.onclick=()=>{const ta=$("campoConteudo"),start=ta.selectionStart,end=ta.selectionEnd,selected=ta.value.slice(start,end)||"texto";const fmt=b.dataset.format;const wrappers={bold:["**","**"],italic:["*","*"],h2:["## ",""],ul:["- ",""],quote:["> ",""],code:["`","`"]};const [a,z]=wrappers[fmt];ta.setRangeText(a+selected+z,start,end,"select");ta.focus();ta.dispatchEvent(new Event("input"));});
    $("buscaGlobal").onkeydown=e=>{if(e.key==="Enter"){abrirTela("busca");$("buscaCiclo").value=e.target.value;renderBusca();}};
    $("alternarTema").onclick=async()=>{dados.config.tema=document.body.classList.contains("dark")?"claro":"escuro";aplicarConfig();await persistir();};
    $("configTema").onchange=()=>{};$("salvarConfiguracoes").onclick=async()=>{dados.config.tema=$("configTema").value;dados.config.fonte=$("configFonte").value;aplicarConfig();await persistir();toast("Preferências salvas.");};
    $("exportarBackup").onclick=exportar;$("arquivoImportacao").onchange=e=>{backupPendente=e.target.files[0]||null;$("importarBackup").disabled=!backupPendente;};$("importarBackup").onclick=importar;
    $("campoTitulo").addEventListener("input",agendarAutoSave);
    window.addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="s"){e.preventDefault();salvarFicha(false);}if(e.key==="/"&&!["INPUT","TEXTAREA"].includes(document.activeElement.tagName)){e.preventDefault();$("buscaGlobal").focus();}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="n"){e.preventDefault();novoRascunho();}});
  }
  async function iniciar(){dados=await BancoMedico.iniciar();dados.config=dados.config||{tema:"claro",fonte:"16"};aplicarConfig();ligarEventos();renderCiclos();renderInicio();abrirTela("inicio");}
  iniciar().catch(e=>{console.error(e);toast("Ocorreu um erro ao iniciar o aplicativo.");});
})();