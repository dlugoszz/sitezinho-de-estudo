(() => {
  const KEY = "segundoCerebroMedico_v1";
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : "id-" + Date.now() + "-" + Math.random().toString(16).slice(2));
  const agora = () => new Date().toISOString();
  const ciclosPadrao = [
    {id:"basico",nome:"Ciclo básico",icone:"🧬",ordem:0,disciplinas:["Anatomia","Histologia","Embriologia","Fisiologia","Bioquímica","Biologia Celular e Genética","Microbiologia","Imunologia","Parasitologia","Patologia Geral","Farmacologia","Bioestatística e Epidemiologia","Metodologia Científica","Psicologia Médica","Bioética"]},
    {id:"clinico",nome:"Ciclo clínico",icone:"🩺",ordem:1,disciplinas:["Semiologia","Fisiopatologia","Patologia Especial","Clínica Médica","Cirurgia Geral","Ortopedia","Urologia","Otorrinolaringologia","Oftalmologia","Pediatria","Ginecologia e Obstetrícia","Medicina Preventiva e Saúde Coletiva","Medicina Legal","Radiologia e Diagnóstico por Imagem","Medicina de Emergência"]},
    {id:"internato",nome:"Internato",icone:"🏥",ordem:2,disciplinas:["Clínica Médica","Cirurgia","Pediatria","Ginecologia e Obstetrícia","Saúde Coletiva","Urgência e Emergência"]}
  ];
  function montarInicial(){
    const ciclos = ciclosPadrao.map(c=>({id:c.id,nome:c.nome,icone:c.icone,ordem:c.ordem,arquivado:false}));
    const disciplinas = [];
    ciclosPadrao.forEach(c=>c.disciplinas.forEach((nome,i)=>disciplinas.push({id:uid(),cicloId:c.id,nome,descricao:"",ordem:i,arquivado:false})));
    const ficha = (titulo,tipo,disciplinaId,conteudo,tags=[])=>({id:uid(),titulo,tipo,status:"estudando",disciplinaId,conteudo,tags,favorito:false,campos:{},criadoEm:agora(),atualizadoEm:agora(),historico:[]});
    const anatomia=disciplinas.find(d=>d.cicloId==="basico"&&d.nome==="Anatomia");
    const farmaco=disciplinas.find(d=>d.cicloId==="basico"&&d.nome==="Farmacologia");
    const clin=disciplinas.find(d=>d.cicloId==="internato"&&d.nome==="Clínica Médica");
    const fichas=[
      ficha("EXEMPLO – Organização de uma ficha de condição","doenca",anatomia.id,"## Conceito\\nEste é um modelo demonstrativo. Substitua pelo seu conteúdo de estudo.\\n\\n## Fisiopatologia\\nDescreva aqui os mecanismos envolvidos.\\n\\n## Manifestações clínicas\\n- Sinal ou sintoma 1\\n- Sinal ou sintoma 2\\n\\n## Diagnóstico e referências\\nRegistre critérios e fontes confiáveis.",["modelo","exemplo"]),
      ficha("EXEMPLO – Ficha de medicamento","farmaco",farmaco.id,"## Classe farmacológica\\nPreencha a classe e o mecanismo de ação com base em bibliografia confiável.\\n\\n## Mecanismo de ação\\nDescreva o alvo e o efeito farmacológico.\\n\\n## Indicações e segurança\\nConsulte fontes oficiais e materiais atualizados. Não use esta ficha como orientação de tratamento.",["modelo","exemplo"]),
      ficha("EXEMPLO – Caso clínico fictício","caso",clin.id,"## Identificação fictícia\\nPaciente fictício, sem dados identificáveis.\\n\\n## Queixa principal e história\\nEscreva os dados educacionais do caso.\\n\\n## Hipóteses para discussão\\n- Hipótese A\\n- Hipótese B\\n\\n## Aprendizados e dúvidas\\nRegistre o raciocínio e as questões para revisar.",["modelo","exemplo"])
    ];
    return {versao:1,ciclos,disciplinas,fichas,config:{tema:"claro",fonte:"16"}};
  }
  let db = null, memoria = null;
  async function abrirDB(){
    if(!("indexedDB" in window)) return null;
    return new Promise(resolve=>{
      const req=indexedDB.open("SegundoCerebroMedico",1);
      req.onupgradeneeded=()=>{const d=req.result;if(!d.objectStoreNames.contains("estado"))d.createObjectStore("estado");};
      req.onsuccess=()=>resolve(req.result);req.onerror=()=>resolve(null);
    });
  }
  async function ler(){
    if(db){return new Promise(resolve=>{const tx=db.transaction("estado","readonly");const r=tx.objectStore("estado").get("principal");r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>resolve(null);});}
    try{return JSON.parse(localStorage.getItem(KEY)||"null");}catch{return null;}
  }
  async function gravar(dados){
    memoria=dados;
    if(db){await new Promise(resolve=>{const tx=db.transaction("estado","readwrite");tx.objectStore("estado").put(dados,"principal");tx.oncomplete=resolve;tx.onerror=resolve;});}
    try{localStorage.setItem(KEY,JSON.stringify(dados));}catch(e){console.warn("Não foi possível salvar no armazenamento local.",e);}
  }
  async function iniciar(){db=await abrirDB();let dados=await ler();if(!dados||!Array.isArray(dados.ciclos)||!Array.isArray(dados.disciplinas)||!Array.isArray(dados.fichas)){dados=montarInicial();await gravar(dados);}memoria=dados;return dados;}
  window.BancoMedico={iniciar,gravar,novoId:uid,agora,exportar:()=>JSON.stringify(memoria,null,2),importar:async d=>{if(!d||!Array.isArray(d.ciclos)||!Array.isArray(d.disciplinas)||!Array.isArray(d.fichas))throw new Error("Arquivo de backup inválido.");await gravar(d);memoria=d;return d;},snapshot:()=>memoria};
})();