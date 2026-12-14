(() => {
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function inline(s){return esc(s).replace(/`([^`]+)`/g,"<code>$1</code>").replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/\*(.+?)\*/g,"<em>$1</em>").replace(/\[\[(.+?)\]\]/g,'<span class="internal-link">$1</span>');}
  function render(md){
    const lines=String(md||"").replace(/\r/g,"").split("\n");let out=[],list=null,code=false,codeLines=[];
    const close=()=>{if(list){out.push(`</${list}>`);list=null;}};
    for(const line of lines){
      if(line.trim().startsWith("```")){close();if(code){out.push("<pre><code>"+esc(codeLines.join("\n"))+"</code></pre>");codeLines=[];code=false;}else code=true;continue;}
      if(code){codeLines.push(line);continue;}
      if(!line.trim()){close();continue;}
      let m;
      if((m=line.match(/^(#{1,3})\s+(.+)/))){close();const n=m[1].length;out.push(`<h${n}>${inline(m[2])}</h${n}>`);}
      else if((m=line.match(/^>\s?(.*)/))){close();out.push(`<blockquote>${inline(m[1])}</blockquote>`);}
      else if((m=line.match(/^\s*[-*]\s+(.+)/))){if(list!=="ul"){close();list="ul";out.push("<ul>");}out.push(`<li>${inline(m[1])}</li>`);}
      else if((m=line.match(/^\s*\d+\.\s+(.+)/))){if(list!=="ol"){close();list="ol";out.push("<ol>");}out.push(`<li>${inline(m[1])}</li>`);}
      else{close();out.push(`<p>${inline(line)}</p>`);}
    }
    close();if(code)out.push("<pre><code>"+esc(codeLines.join("\n"))+"</code></pre>");
    return out.join("\n")||'<p class="muted">A prévia do seu texto aparecerá aqui.</p>';
  }
  const campos={doenca:["Definição","Etiologia","Fisiopatologia","Manifestações clínicas","Diagnóstico","Tratamento (estudo)","Complicações","Referências"],farmaco:["Classe farmacológica","Mecanismo de ação","Indicações","Contraindicações e precauções","Reações adversas","Interações","Referências"],aula:["Objetivos","Conceitos principais","Pontos importantes","Dúvidas","Referências"],caso:["Queixa principal","História clínica fictícia","Achados relevantes","Hipóteses para discussão","Aprendizados","Dúvidas"],livre:[]};
  window.EditorMedico={render,campos,escape:esc};
})();