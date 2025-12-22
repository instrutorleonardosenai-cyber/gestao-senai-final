import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { ShoppingCart, Package, Printer, Layers, Plus, Trash2, Box, Lock, User, Mail, Shield, BarChart3, CheckSquare, Square, FileText, MapPin, Phone, Briefcase, Clock, Calendar, TrendingUp, Users, DollarSign } from 'lucide-react';
import './style.css';

// --- ⚠️ COLE SUA CHAVE AQUI DENTRO DAS ASPAS ---
const SUPABASE_URL = 'https://jqyyuktflhmxlqyponzt.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpxeXl1a3RmbGhteGxxeXBvbnp0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYxNTA0MDksImV4cCI6MjA4MTcyNjQwOX0.flzce5-pjOj5b8IAOBaFi7JlT476hbn1wDf7nMhVlfs'; 

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export default function App() {
  // --- LOGIN ---
  const [usuarioLogado, setUsuarioLogado] = useState(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginSenha, setLoginSenha] = useState('');
  const [erroLogin, setErroLogin] = useState('');

  // --- NAVEGAÇÃO ---
  const [tela, setTela] = useState('pedido');
  const [loading, setLoading] = useState(false);

  // --- DADOS ---
  const [materiais, setMateriais] = useState([]);
  const [cursos, setCursos] = useState([]); 
  const [cursoItens, setCursoItens] = useState([]); 
  const [fornecedores, setFornecedores] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [historico, setHistorico] = useState([]);

  // --- PEDIDO ---
  const [cursoSelecionado, setCursoSelecionado] = useState('');
  const [fornecedorSelecionado, setFornecedorSelecionado] = useState('');
  const [itensDoPedido, setItensDoPedido] = useState([]);
  const [telefoneRetorno, setTelefoneRetorno] = useState('');
  const [observacao, setObservacao] = useState('');

  // --- CADASTROS ---
  const [novoMaterial, setNovoMaterial] = useState({ nome: '', unidade: 'un', categoria: 'Consumo' });
  const [novoCurso, setNovoCurso] = useState(''); 
  const [novoUsuario, setNovoUsuario] = useState({ nome: '', email: '', senha: '', role: 'user' }); 
  const [novoFornecedor, setNovoFornecedor] = useState({ nome: '', email: '', telefone: '', contato_nome: '', cep: '', endereco: '', numero: '', ramo: '' });

  useEffect(() => {
    if (usuarioLogado) carregarDados();
  }, [usuarioLogado]);

  // --- LÓGICA DO PEDIDO ---
  useEffect(() => {
    if (cursoSelecionado && materiais.length > 0) {
      const itensVinculados = cursoItens.filter(i => i.curso_id == cursoSelecionado);
      const listaVisual = itensVinculados.map(item => {
        const mat = materiais.find(m => m.id === item.material_id);
        if (!mat) return null;
        const qtdSegura = item.quantidade ? Number(item.quantidade) : 1;
        return { ...mat, qtdOriginal: qtdSegura };
      }).filter(Boolean);
      setItensDoPedido(listaVisual);
      setObservacao('');
    } else {
      setItensDoPedido([]);
    }
  }, [cursoSelecionado, materiais, cursoItens]);

  async function carregarDados() {
    setLoading(true);
    const { data: mat } = await supabase.from('materiais').select('*').order('nome');
    const { data: cur } = await supabase.from('cursos').select('*').order('nome');
    const { data: ite } = await supabase.from('curso_itens').select('*');
    const { data: forn } = await supabase.from('fornecedores').select('*').order('nome');
    const { data: usu } = await supabase.from('usuarios').select('*');
    const { data: hist } = await supabase.from('historico_pedidos').select('*').order('data_envio', { ascending: false });
    
    setMateriais(mat || []); setCursos(cur || []); setCursoItens(ite || []);
    setFornecedores(forn || []); setUsuarios(usu || []); setHistorico(hist || []);
    setLoading(false);
  }

  async function handleLogin() {
    setLoading(true);
    const { data, error } = await supabase.from('usuarios').select('*').eq('email', loginEmail).eq('senha', loginSenha).single();
    if (error || !data) { setErroLogin('Credenciais inválidas.'); setLoading(false); } 
    else { setUsuarioLogado(data); setLoading(false); }
  }

  // --- FUNÇÕES DE AÇÃO ---
  function atualizarQuantidade(index, novoValor) {
    const novaLista = [...itensDoPedido];
    const qtd = Number(novoValor) < 0 ? 0 : Number(novoValor);
    novaLista[index].qtdOriginal = qtd;
    setItensDoPedido(novaLista);
  }

  function removerItemDoPedido(index) {
    if(!window.confirm("Remover este item da lista de envio?")) return;
    const novaLista = [...itensDoPedido];
    novaLista.splice(index, 1);
    setItensDoPedido(novaLista);
  }

  async function excluirItem(tabela, id) {
    if (!window.confirm('Tem certeza que deseja excluir este item do banco de dados?')) return;
    await supabase.from(tabela).delete().eq('id', id);
    carregarDados();
  }

  // --- SALVAR CADASTROS ---
  async function salvarFornecedor() {
    if (!novoFornecedor.nome) return alert('Nome obrigatório.');
    await supabase.from('fornecedores').insert([{...novoFornecedor, empresa: novoFornecedor.nome}]);
    alert('Salvo!'); carregarDados(); setNovoFornecedor({ nome: '', email: '', telefone: '', contato_nome: '', cep: '', endereco: '', numero: '', ramo: '' });
  }
  async function salvarMaterial() {
    if (!novoMaterial.nome) return;
    await supabase.from('materiais').insert([novoMaterial]);
    setNovoMaterial({ nome: '', unidade: 'un', categoria: 'Consumo' }); carregarDados();
  }
  async function salvarCurso() {
    if (!novoCurso) return;
    await supabase.from('cursos').insert([{ nome: novoCurso }]);
    setNovoCurso(''); carregarDados();
  }
  async function salvarUsuario() {
    if (!novoUsuario.nome || !novoUsuario.email) return alert('Preencha tudo!');
    await supabase.from('usuarios').insert([novoUsuario]);
    setNovoUsuario({ nome: '', email: '', senha: '', role: 'user' }); alert('Salvo!'); carregarDados();
  }

  // --- ENVIAR PEDIDO ---
  async function enviarPedido(tipo) {
    if (!cursoSelecionado || !fornecedorSelecionado) return alert('Selecione Curso e Fornecedor.');
    if (itensDoPedido.length === 0) return alert('A lista está vazia!');

    const cursoNome = cursos.find(c => c.id == cursoSelecionado)?.nome;
    const forn = fornecedores.find(f => f.id == fornecedorSelecionado);
    const nomeFornecedor = forn.nome || forn.empresa; 

    await supabase.from('historico_pedidos').insert([{
      usuario_nome: usuarioLogado.nome,
      usuario_email: usuarioLogado.email,
      fornecedor_nome: nomeFornecedor,
      curso_nome: cursoNome,
      tipo_acao: tipo,
      detalhes: `${itensDoPedido.length} itens. Obs: ${observacao}`
    }]);

    let texto = `Olá ${forn.contato_nome || 'Parceiro'},\n\nSolicitamos orçamento:\nCurso: ${cursoNome}\n\n`;
    itensDoPedido.forEach(item => { 
        const unidadeSegura = item.unidade || 'un';
        texto += `- ${item.qtdOriginal} ${unidadeSegura} de ${item.nome}\n`; 
    });
    if(observacao) texto += `\nOBS: ${observacao}`;
    texto += `\nAtt,\n${usuarioLogado.nome}\nSENAI`;

    if (tipo === 'email') { window.open(`mailto:${forn.email}?subject=Orçamento SENAI&body=${encodeURIComponent(texto)}`); } 
    else { setTimeout(() => window.print(), 500); }
    
    const { data: hist } = await supabase.from('historico_pedidos').select('*').order('data_envio', { ascending: false });
    setHistorico(hist || []);
  }

  // --- CÁLCULOS DASHBOARD ---
  const rankingCursos = historico.reduce((acc, curr) => { acc[curr.curso_nome] = (acc[curr.curso_nome] || 0) + 1; return acc; }, {});
  const dadosGrafico = Object.entries(rankingCursos).sort((a,b) => b[1] - a[1]).slice(0, 4); 
  const totalPedidos = historico.length; 
  const fornecedorAtual = fornecedores.find(f => f.id == fornecedorSelecionado);
  const cursoAtualNome = cursos.find(c => c.id == cursoSelecionado)?.nome;
  const historicoDoCurso = historico.filter(h => h.curso_nome === cursoAtualNome).slice(0, 5);

  if (!usuarioLogado) {
    return (
      <div className="login-wrapper">
        <div className="login-card">
          <div style={{textAlign:'center', marginBottom:20}}><Lock size={50} color="#ce0000"/></div>
          <h2>Gestão de Material</h2>
          <p>Acesso Restrito SENAI</p>
          <input type="email" value={loginEmail} onChange={e=>setLoginEmail(e.target.value)} placeholder="E-mail" />
          <input type="password" value={loginSenha} onChange={e=>setLoginSenha(e.target.value)} placeholder="Senha" />
          {erroLogin && <span className="error">{erroLogin}</span>}
          <button onClick={handleLogin}>{loading ? '...' : 'ENTRAR'}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">📦 GESTÃO</div>
        <div className="user-box"><User size={16}/> {usuarioLogado.nome}</div>
        <nav>
          <button className={tela==='pedido'?'active':''} onClick={()=>setTela('pedido')}><Printer size={18}/> Pedido</button>
          <button className={tela==='historico'?'active':''} onClick={()=>setTela('historico')}><Clock size={18}/> Histórico</button>
          {usuarioLogado.role === 'admin' && <button className={tela==='dashboard'?'active':''} onClick={()=>setTela('dashboard')}><BarChart3 size={18}/> Dashboard BI</button>}
          <div className="menu-divisor">CADASTROS</div>
          <button className={tela==='materiais'?'active':''} onClick={()=>setTela('materiais')}><Box size={18}/> Catálogo</button>
          <button className={tela==='cursos'?'active':''} onClick={()=>setTela('cursos')}><Layers size={18}/> Cursos</button>
          {usuarioLogado.role === 'admin' && (
            <>
              <button className={tela==='fornecedores'?'active':''} onClick={()=>setTela('fornecedores')}><Package size={18}/> Fornecedores</button>
              <button className={tela==='usuarios'?'active':''} onClick={()=>setTela('usuarios')}><Shield size={18}/> Usuários</button>
            </>
          )}
        </nav>
        <button className="btn-logout" onClick={()=>setUsuarioLogado(null)}>Sair</button>
      </aside>

      <main className="content-area">
        <header className={tela === 'dashboard' ? 'header-transparent' : ''}>
          <h2>{tela === 'dashboard' ? 'Painel Executivo' : tela.replace('_', ' ').toUpperCase()}</h2>
        </header>

        <div className={`work-area ${tela === 'dashboard' ? 'dashboard-bg' : ''}`}>
          
          {/* --- DASHBOARD COMPLETO (RESTAURADO) --- */}
          {tela === 'dashboard' && (
             <div className="dashboard-container">
                <div className="kpi-row">
                  <div className="glass-card"><div className="icon-bg blue"><FileText size={24} color="white"/></div><div><h3>Total Pedidos</h3><h1>{historico.length}</h1></div></div>
                  <div className="glass-card"><div className="icon-bg green"><Layers size={24} color="white"/></div><div><h3>Cursos Ativos</h3><h1>{cursos.length}</h1></div></div>
                  <div className="glass-card"><div className="icon-bg purple"><Package size={24} color="white"/></div><div><h3>Fornecedores</h3><h1>{fornecedores.length}</h1></div></div>
                  <div className="glass-card"><div className="icon-bg orange"><Users size={24} color="white"/></div><div><h3>Usuários</h3><h1>{usuarios.length}</h1></div></div>
                </div>
                <div className="charts-row">
                   <div className="chart-card">
                      <h3>📊 Cursos com Mais Demandas</h3>
                      <div className="chart-bars">
                        {dadosGrafico.length === 0 ? <p>Sem dados.</p> : 
                          dadosGrafico.map(([nome, qtd], idx) => {
                            const porcentagem = Math.min((qtd / (totalPedidos || 1)) * 100 * 2, 100); 
                            return (<div key={idx} className="bar-group"><div className="bar-label"><span>{nome}</span> <span>{qtd} pedidos</span></div><div className="bar-track"><div className="bar-fill" style={{width: `${porcentagem}%`}}></div></div></div>);
                          })
                        }
                      </div>
                   </div>
                   <div className="chart-card">
                      <h3>🕒 Atividade Recente</h3>
                      <div className="activity-list">
                        {historico.slice(0, 5).map(h => (<div key={h.id} className="activity-item"><div className="dot"></div><div><strong>{h.usuario_nome}</strong> pediu p/ <br/><small>{h.fornecedor_nome}</small></div><span className="time">{new Date(h.data_envio).toLocaleDateString()}</span></div>))}
                      </div>
                   </div>
                </div>
             </div>
          )}

          {/* --- PEDIDO (COM NOVA LÓGICA) --- */}
          {tela === 'pedido' && (
            <div className="panel">
               <div className="print-only-header">
                  <div style={{textAlign:'center', marginBottom: 20}}>
                    <h1 style={{margin:0, fontSize:'1.4rem', color:'#ce0000', textTransform: 'uppercase'}}>SENAI Presidente Prudente</h1>
                    <h2 style={{margin:0, fontSize:'1.1rem', color:'#333', fontWeight: 'normal', marginBottom: 5}}>"Santo Paschoal Crepaldi"</h2>
                    <p style={{margin:'2px 0', fontSize:'0.85rem'}}>Rua Roberto Mange, 151 - Jardim Marupiara - Presidente Prudente/SP</p>
                    <p style={{margin:'2px 0', fontSize:'0.85rem'}}>CEP: 19060-030 | Telefone: (18) 3902-8500</p>
                  </div>
                  <hr style={{borderColor:'#ccc'}}/>
                  <h2 style={{textAlign:'center', marginTop:20, textTransform:'uppercase'}}>Orçamento de Material</h2>
                  {cursoAtualNome && <p style={{textAlign:'center', fontWeight:'bold'}}>Lista ref.: {cursoAtualNome}</p>}
               </div>

               <div className="row screen-only">
                 <div className="field">
                    <label>1. Lista (Curso):</label>
                    <select value={cursoSelecionado} onChange={e=>setCursoSelecionado(e.target.value)}>
                      <option value="">-- Selecione --</option>
                      {cursos.map(c=><option key={c.id} value={c.id}>{c.nome}</option>)}
                    </select>
                 </div>
                 <div className="field">
                    <label>2. Fornecedor:</label>
                    <select value={fornecedorSelecionado} onChange={e=>setFornecedorSelecionado(e.target.value)}>
                      <option value="">-- Selecione --</option>
                      {fornecedores.map(f=><option key={f.id} value={f.id}>{f.nome || f.empresa}</option>)}
                    </select>
                 </div>
               </div>

               {cursoSelecionado && (
                 <>
                   <div className="order-list">
                      <table className="std-table">
                        <thead><tr><th>Material</th><th style={{width: 100, textAlign:'center'}}>Qtd</th><th>Unid.</th><th className="screen-only" style={{width:50}}>Excluir</th></tr></thead>
                        <tbody>
                          {itensDoPedido.map((item, idx) => (
                            <tr key={idx}>
                              <td>{item.nome} <small>({item.categoria})</small></td>
                              <td style={{textAlign:'center'}}><input type="number" min="0" value={item.qtdOriginal} onChange={(e)=>atualizarQuantidade(idx, e.target.value)} style={{width:60, padding:5, textAlign:'center'}} /></td>
                              <td>{item.unidade || 'un'}</td>
                              <td className="screen-only" style={{textAlign:'center'}}><button onClick={()=>removerItemDoPedido(idx)} title="Remover desta lista"><Trash2 color="red" size={18}/></button></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                   </div>
                   <div style={{marginTop: 20}}><label>Observações:</label><textarea className="obs-area" placeholder="Ex: Entregar somente de manhã..." value={observacao} onChange={(e)=>setObservacao(e.target.value)}/></div>
                   <div className="print-only-footer">
                      {observacao && <div style={{marginTop:20, border:'1px solid #ddd', padding:10}}><strong>OBSERVAÇÕES:</strong><br/>{observacao}</div>}
                      <div style={{display:'flex', justifyContent:'space-between', marginTop: 30}}>
                        <div className="info-block"><strong>Requisitante (SENAI):</strong><br/>{usuarioLogado.nome}<br/>{telefoneRetorno && <span>Contato: {telefoneRetorno}</span>}</div>
                        <div className="info-block"><strong>Fornecedor:</strong><br/>{fornecedorAtual ? (fornecedorAtual.nome || fornecedorAtual.empresa) : 'Não selecionado'}</div>
                      </div>
                   </div>
                   <div className="actions screen-only" style={{alignItems:'flex-end'}}>
                      <div className="field" style={{marginRight:10}}><label style={{fontSize:'0.8rem'}}>WhatsApp retorno (Opcional):</label><input placeholder="(18) 99999-9999" value={telefoneRetorno} onChange={e=>setTelefoneRetorno(e.target.value)} style={{padding:8}}/></div>
                      <button className="btn-primary" onClick={()=>enviarPedido('email')}>📧 Enviar E-mail</button>
                      <button className="btn-secondary" onClick={()=>enviarPedido('impressao')}>🖨️ Imprimir / PDF</button>
                   </div>
                   {historicoDoCurso.length > 0 && <div className="historico-box screen-only"><h4>📜 Histórico deste Curso</h4><ul>{historicoDoCurso.map(h => (<li key={h.id}>Data: {new Date(h.data_envio).toLocaleDateString()} | Para: {h.fornecedor_nome} | <strong>{h.usuario_nome}</strong></li>))}</ul></div>}
                 </>
               )}
            </div>
          )}

          {/* --- HISTÓRICO GERAL (RESTAURADO) --- */}
          {tela === 'historico' && <div className="panel"><h3>Histórico Geral</h3><table className="std-table"><thead><tr><th>Data</th><th>Quem</th><th>Para</th><th>Curso</th></tr></thead><tbody>{historico.map(h => (<tr key={h.id}><td>{new Date(h.data_envio).toLocaleDateString()}</td><td>{h.usuario_nome}</td><td>{h.fornecedor_nome}</td><td>{h.curso_nome}</td></tr>))}</tbody></table></div>}

          {/* --- FORNECEDORES (RESTAURADO) --- */}
          {tela === 'fornecedores' && (
            <div className="panel">
               <h3>Cadastrar Parceiro</h3>
               <div className="row-inline"><div className="field" style={{flex:2}}><label>Nome Empresa *</label><input value={novoFornecedor.nome} onChange={e=>setNovoFornecedor({...novoFornecedor, nome:e.target.value})}/></div><div className="field" style={{flex:1}}><label>Ramo</label><input placeholder="Ex: Construção" value={novoFornecedor.ramo} onChange={e=>setNovoFornecedor({...novoFornecedor, ramo:e.target.value})}/></div></div>
               <div className="row-inline"><div className="field"><label>Contato</label><input value={novoFornecedor.contato_nome} onChange={e=>setNovoFornecedor({...novoFornecedor, contato_nome:e.target.value})}/></div><div className="field"><label>E-mail *</label><input value={novoFornecedor.email} onChange={e=>setNovoFornecedor({...novoFornecedor, email:e.target.value})}/></div><div className="field"><label>Telefone</label><input value={novoFornecedor.telefone} onChange={e=>setNovoFornecedor({...novoFornecedor, telefone:e.target.value})}/></div></div>
               <div className="row-inline"><div className="field" style={{flex:2}}><label>Endereço Completo</label><input value={novoFornecedor.endereco} onChange={e=>setNovoFornecedor({...novoFornecedor, endereco:e.target.value})}/></div><button className="btn-add" style={{marginTop:24}} onClick={salvarFornecedor} title="Salvar"><Plus color="white"/></button></div>
               <h3 style={{marginTop:30}}>Lista de Fornecedores</h3>
               <table className="std-table"><thead><tr><th>Empresa</th><th>Contato</th><th>Endereço</th><th>Ação</th></tr></thead><tbody>{fornecedores.map(f => (<tr key={f.id}><td><strong>{f.nome || f.empresa}</strong><br/><small>{f.ramo}</small></td><td>{f.email}<br/><small>{f.telefone}</small></td><td>{f.endereco}</td><td><button className="btn-icon" onClick={()=>excluirItem('fornecedores', f.id)} style={{color:'red', border:'none', background:'none', cursor:'pointer'}}><Trash2 size={18}/></button></td></tr>))}</tbody></table>
            </div>
          )}

           {/* --- MATERIAIS (RESTAURADO) --- */}
           {tela === 'materiais' && (
             <div className="panel">
                <h3>Catálogo de Materiais</h3>
                <div className="row-inline"><div className="field" style={{flex:2}}><label>Nome do Item</label><input value={novoMaterial.nome} onChange={e=>setNovoMaterial({...novoMaterial, nome:e.target.value})}/></div><div className="field" style={{flex:1}}><label>Categoria</label><select value={novoMaterial.categoria} onChange={e=>setNovoMaterial({...novoMaterial, categoria:e.target.value})}><option>Consumo</option><option>Ferramentas</option><option>Didáticos</option><option>Geral</option></select></div><div className="field" style={{width: 80}}><label>Unid.</label><select value={novoMaterial.unidade} onChange={e=>setNovoMaterial({...novoMaterial, unidade:e.target.value})}><option value="un">Un</option><option value="cx">Cx</option><option value="pct">Pct</option><option value="m">m</option></select></div><button className="btn-add" style={{marginTop:24}} onClick={salvarMaterial}><Plus color="white"/></button></div>
                <div className="list-grid">{materiais.map(m => (<div key={m.id} className="grid-item"><div style={{flex:1}}><b>{m.nome}</b><br/><span className={`tag ${m.categoria}`}>{m.categoria}</span> <small>({m.unidade})</small></div><button onClick={()=>excluirItem('materiais', m.id)} style={{border:'none', background:'none', cursor:'pointer', color:'#999'}}><Trash2 size={16}/></button></div>))}</div>
             </div>
           )}

           {/* --- CURSOS (RESTAURADO) --- */}
           {tela === 'cursos' && (
             <div className="panel">
               <h3>Gestão de Listas (Cursos)</h3>
               <div className="row-inline"><div className="field"><label>Nome do Novo Curso / Lista</label><input value={novoCurso} onChange={e=>setNovoCurso(e.target.value)} placeholder="Ex: Eletricista 2025"/></div><button className="btn-add" style={{marginTop:24}} onClick={salvarCurso}><Plus color="white"/></button></div>
               <div className="list-container" style={{marginTop:20}}>{cursos.map(c => (<div key={c.id} className="simple-item" style={{display:'flex', justifyContent:'space-between', padding:15, borderBottom:'1px solid #eee'}}><span>{c.nome}</span><button onClick={()=>excluirItem('cursos', c.id)} style={{border:'none', background:'none', cursor:'pointer', color:'red'}}><Trash2 size={16}/></button></div>))}</div>
             </div>
           )}

           {/* --- USUÁRIOS (RESTAURADO) --- */}
           {tela === 'usuarios' && (
             <div className="panel">
               <h3>Controle de Usuários</h3>
               <div className="row-inline"><div className="field"><label>Nome</label><input value={novoUsuario.nome} onChange={e=>setNovoUsuario({...novoUsuario, nome:e.target.value})}/></div><div className="field"><label>E-mail</label><input value={novoUsuario.email} onChange={e=>setNovoUsuario({...novoUsuario, email:e.target.value})}/></div><div className="field"><label>Senha</label><input value={novoUsuario.senha} onChange={e=>setNovoUsuario({...novoUsuario, senha:e.target.value})}/></div><div className="field" style={{maxWidth:100}}><label>Perfil</label><select value={novoUsuario.role} onChange={e=>setNovoUsuario({...novoUsuario, role:e.target.value})}><option value="user">Comum</option><option value="admin">Admin</option></select></div><button className="btn-add" style={{marginTop:24}} onClick={salvarUsuario}><Plus color="white"/></button></div>
               <table className="std-table"><thead><tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Ação</th></tr></thead><tbody>{usuarios.map(u => (<tr key={u.id}><td>{u.nome}</td><td>{u.email}</td><td>{u.role === 'admin' ? <span className="tag" style={{background:'red', color:'white'}}>ADMIN</span> : 'Comum'}</td><td><button onClick={()=>excluirItem('usuarios', u.id)} style={{border:'none', background:'none', cursor:'pointer', color:'red'}}><Trash2 size={16}/></button></td></tr>))}</tbody></table>
             </div>
           )}
        </div>
      </main>
    </div>
  );
}