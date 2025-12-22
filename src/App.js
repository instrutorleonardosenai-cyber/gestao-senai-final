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
  const [multiplicador, setMultiplicador] = useState(1);
  const [telefoneRetorno, setTelefoneRetorno] = useState(''); // Novo para impressão

  // --- CADASTROS ---
  const [novoMaterial, setNovoMaterial] = useState({ nome: '', unidade: 'un', categoria: 'Consumo' });
  const [novoCurso, setNovoCurso] = useState(''); 
  const [novoUsuario, setNovoUsuario] = useState({ nome: '', email: '', senha: '', role: 'user' }); 
  
  const [novoFornecedor, setNovoFornecedor] = useState({ 
    nome: '', email: '', telefone: '', contato_nome: '', 
    cep: '', endereco: '', numero: '', ramo: '' 
  });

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
        return {
          ...mat,
          qtdOriginal: qtdSegura,
          selecionado: true 
        };
      }).filter(Boolean);

      setItensDoPedido(listaVisual);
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
    
    setMateriais(mat || []);
    setCursos(cur || []);
    setCursoItens(ite || []);
    setFornecedores(forn || []);
    setUsuarios(usu || []);
    setHistorico(hist || []);
    setLoading(false);
  }

  async function handleLogin() {
    setLoading(true);
    const { data, error } = await supabase.from('usuarios').select('*').eq('email', loginEmail).eq('senha', loginSenha).single();
    if (error || !data) {
      setErroLogin('Credenciais inválidas.');
      setLoading(false);
    } else {
      setUsuarioLogado(data);
      setLoading(false);
    }
  }

  // --- FUNÇÕES DE EXCLUSÃO ---
  async function excluirItem(tabela, id) {
    if (!window.confirm('Tem certeza que deseja excluir este item?')) return;
    await supabase.from(tabela).delete().eq('id', id);
    carregarDados();
  }

  // --- FUNÇÕES DE CADASTRO ---
  async function salvarFornecedor() {
    if (!novoFornecedor.nome && !novoFornecedor.empresa) return alert('Nome da empresa é obrigatório.');
    const dadosSalvar = { ...novoFornecedor, nome: novoFornecedor.nome, empresa: novoFornecedor.nome };
    const { error } = await supabase.from('fornecedores').insert([dadosSalvar]);
    if (error) { alert('Erro: ' + error.message); } 
    else {
      alert('Fornecedor Salvo!');
      setNovoFornecedor({ nome: '', email: '', telefone: '', contato_nome: '', cep: '', endereco: '', numero: '', ramo: '' });
      carregarDados();
    }
  }

  async function salvarMaterial() {
    if (!novoMaterial.nome) return;
    await supabase.from('materiais').insert([novoMaterial]);
    setNovoMaterial({ nome: '', unidade: 'un', categoria: 'Consumo' });
    carregarDados();
  }

  async function salvarCurso() {
    if (!novoCurso) return;
    await supabase.from('cursos').insert([{ nome: novoCurso }]);
    setNovoCurso('');
    carregarDados();
  }

  async function salvarUsuario() {
    if (!novoUsuario.nome || !novoUsuario.email || !novoUsuario.senha) return alert('Preencha todos os campos!');
    await supabase.from('usuarios').insert([novoUsuario]);
    setNovoUsuario({ nome: '', email: '', senha: '', role: 'user' });
    alert('Usuário cadastrado!');
    carregarDados();
  }

  function toggleItem(index) {
    const novaLista = [...itensDoPedido];
    novaLista[index].selecionado = !novaLista[index].selecionado;
    setItensDoPedido(novaLista);
  }

  // --- ENVIAR PEDIDO ---
  async function enviarPedido(tipo) {
    if (!cursoSelecionado || !fornecedorSelecionado) return alert('Selecione Curso e Fornecedor.');
    
    const itensFinais = itensDoPedido.filter(i => i.selecionado);
    if (itensFinais.length === 0) return alert('Nenhum item selecionado!');

    const cursoNome = cursos.find(c => c.id == cursoSelecionado)?.nome;
    const forn = fornecedores.find(f => f.id == fornecedorSelecionado);
    const nomeFornecedor = forn.nome || forn.empresa; 

    await supabase.from('historico_pedidos').insert([{
      usuario_nome: usuarioLogado.nome,
      usuario_email: usuarioLogado.email,
      fornecedor_nome: nomeFornecedor,
      curso_nome: cursoNome,
      tipo_acao: tipo,
      detalhes: `${itensFinais.length} itens (x${multiplicador})`
    }]);

    let texto = `Olá ${forn.contato_nome || 'Parceiro'},\n\n`;
    texto += `Solicitamos orçamento para o curso: ${cursoNome}\n`;
    texto += `Empresa: ${nomeFornecedor} (A/C: ${forn.ramo || 'Vendas'})\n\n`;
    
    itensFinais.forEach(item => {
      const qtdTotal = item.qtdOriginal * multiplicador;
      texto += `- ${qtdTotal} ${item.unidade} de ${item.nome}\n`;
    });
    
    texto += `\nAtt,\n${usuarioLogado.nome}\nSENAI`;

    if (tipo === 'email') {
      window.open(`mailto:${forn.email}?subject=Orçamento SENAI - ${cursoNome}&body=${encodeURIComponent(texto)}`);
    } else {
      setTimeout(() => window.print(), 500); 
    }
    carregarDados();
  }

  // --- CÁLCULO PARA O DASHBOARD (GRÁFICO) ---
  const rankingCursos = historico.reduce((acc, curr) => {
    acc[curr.curso_nome] = (acc[curr.curso_nome] || 0) + 1;
    return acc;
  }, {});
  const dadosGrafico = Object.entries(rankingCursos).sort((a,b) => b[1] - a[1]).slice(0, 4); 
  const totalPedidos = historico.length; 

  // --- OBTER DADOS PARA IMPRESSÃO ---
  const fornecedorAtual = fornecedores.find(f => f.id == fornecedorSelecionado);
  const cursoAtualNome = cursos.find(c => c.id == cursoSelecionado)?.nome;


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
          <div className="credits">Elaborado por Cleverson Leonardo dos Santos</div>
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
          
          {/* --- DASHBOARD MODERNO --- */}
          {tela === 'dashboard' && (
             <div className="dashboard-container">
                <div className="kpi-row">
                  <div className="glass-card">
                    <div className="icon-bg blue"><FileText size={24} color="white"/></div>
                    <div><h3>Total Pedidos</h3><h1>{historico.length}</h1></div>
                  </div>
                  <div className="glass-card">
                    <div className="icon-bg green"><Layers size={24} color="white"/></div>
                    <div><h3>Cursos Ativos</h3><h1>{cursos.length}</h1></div>
                  </div>
                  <div className="glass-card">
                    <div className="icon-bg purple"><Package size={24} color="white"/></div>
                    <div><h3>Fornecedores</h3><h1>{fornecedores.length}</h1></div>
                  </div>
                  <div className="glass-card">
                    <div className="icon-bg orange"><Users size={24} color="white"/></div>
                    <div><h3>Usuários</h3><h1>{usuarios.length}</h1></div>
                  </div>
                </div>

                <div className="charts-row">
                   <div className="chart-card">
                      <h3>📊 Cursos com Mais Demandas</h3>
                      <div className="chart-bars">
                        {dadosGrafico.length === 0 ? <p>Sem dados suficientes.</p> : 
                          dadosGrafico.map(([nome, qtd], idx) => {
                            const porcentagem = Math.min((qtd / (totalPedidos || 1)) * 100 * 2, 100); 
                            return (
                              <div key={idx} className="bar-group">
                                <div className="bar-label"><span>{nome}</span> <span>{qtd} pedidos</span></div>
                                <div className="bar-track">
                                  <div className="bar-fill" style={{width: `${porcentagem}%`}}></div>
                                </div>
                              </div>
                            );
                          })
                        }
                      </div>
                   </div>

                   <div className="chart-card">
                      <h3>🕒 Atividade Recente</h3>
                      <div className="activity-list">
                        {historico.slice(0, 5).map(h => (
                           <div key={h.id} className="activity-item">
                             <div className="dot"></div>
                             <div>
                               <strong>{h.usuario_nome}</strong> gerou pedido para <br/>
                               <small>{h.fornecedor_nome}</small>
                             </div>
                             <span className="time">{new Date(h.data_envio).toLocaleDateString()}</span>
                           </div>
                        ))}
                      </div>
                   </div>
                </div>
             </div>
          )}

          {/* --- TELA PEDIDO (COM ESTRUTURA DE IMPRESSÃO) --- */}
          {tela === 'pedido' && (
            <div className="panel">
               {/* --- ÁREA EXCLUSIVA DE IMPRESSÃO (CABEÇALHO) --- */}
               <div className="print-only-header">
                  <div style={{textAlign:'center', marginBottom: 20}}>
                    <h1 style={{margin:0, fontSize:'1.8rem', color:'#ce0000'}}>SENAI</h1>
                    <p style={{margin:'5px 0', fontSize:'0.9rem'}}>Av. Oswaldo Ribeiro, 726 - Jardim Marupiara, Presidente Prudente - SP</p>
                    <p style={{margin:'5px 0', fontSize:'0.9rem'}}>Telefone: (18) 3902-8500</p>
                  </div>
                  <hr style={{borderColor:'#ccc'}}/>
                  <h2 style={{textAlign:'center', marginTop:20, textTransform:'uppercase'}}>Orçamento de Material</h2>
                  {cursoAtualNome && <p style={{textAlign:'center', fontWeight:'bold'}}>Lista ref.: {cursoAtualNome}</p>}
               </div>

               <div className="row screen-only"> {/* 'screen-only' esconde na impressão */}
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
                 <div className="order-list">
                    <div className="toolbar screen-only">
                       <span>Multiplicador:</span>
                       <button className={multiplicador===1?'btn-tgl on':'btn-tgl'} onClick={()=>setMultiplicador(1)}>1x (Normal)</button>
                       <button className={multiplicador===2?'btn-tgl on':'btn-tgl'} onClick={()=>setMultiplicador(2)}>2x (Dobrar)</button>
                       <button className={multiplicador===3?'btn-tgl on':'btn-tgl'} onClick={()=>setMultiplicador(3)}>3x (Triplicar)</button>
                    </div>
                    <table className="std-table">
                      <thead><tr><th className="screen-only">Usar</th><th>Material</th><th>Qtd Base</th><th>Total Final</th></tr></thead>
                      <tbody>
                        {itensDoPedido.map((item, idx) => (
                          <tr key={idx} className={item.selecionado ? 'row-selected' : 'row-muted'}>
                            <td className="screen-only" onClick={()=>toggleItem(idx)} style={{cursor:'pointer', textAlign:'center', width: 50}}>
                               {item.selecionado ? <CheckSquare color="green"/> : <Square color="#ccc"/>}
                            </td>
                            <td>{item.nome} <small>({item.categoria})</small></td>
                            <td>{item.qtdOriginal} {item.unidade}</td>
                            <td><strong>{item.qtdOriginal * multiplicador} {item.unidade}</strong></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                 </div>
               )}

               {/* --- ÁREA EXCLUSIVA DE IMPRESSÃO (RODAPÉ) --- */}
               <div className="print-only-footer">
                  <div className="info-block">
                     <strong>Requisitante (SENAI):</strong><br/>
                     Nome: {usuarioLogado.nome}<br/>
                     E-mail: {usuarioLogado.email}<br/>
                     {telefoneRetorno && <span>Tel/Whats: {telefoneRetorno}</span>}
                  </div>
                  <div className="info-block">
                     <strong>Fornecedor Sugerido:</strong><br/>
                     {fornecedorAtual ? (fornecedorAtual.nome || fornecedorAtual.empresa) : 'Não selecionado'}
                  </div>
               </div>

               <div className="actions screen-only" style={{alignItems:'flex-end'}}>
                  <div className="field" style={{marginRight:10}}>
                     <label style={{fontSize:'0.8rem'}}>WhatsApp retorno (Opcional):</label>
                     <input placeholder="(18) 99999-9999" value={telefoneRetorno} onChange={e=>setTelefoneRetorno(e.target.value)} style={{padding:8}}/>
                  </div>
                  <button className="btn-primary" onClick={()=>enviarPedido('email')}>📧 Enviar E-mail</button>
                  <button className="btn-secondary" onClick={()=>enviarPedido('impressao')}>🖨️ Imprimir / PDF</button>
               </div>
            </div>
          )}

          {tela === 'historico' && (
            <div className="panel">
              <h3>Histórico de Pedidos</h3>
              <table className="std-table">
                <thead><tr><th>Data</th><th>Quem Pediu</th><th>Fornecedor</th><th>Curso</th><th>Tipo</th></tr></thead>
                <tbody>
                  {historico.map(h => (
                    <tr key={h.id}>
                      <td>{new Date(h.data_envio).toLocaleDateString()} <small>{new Date(h.data_envio).toLocaleTimeString()}</small></td>
                      <td>{h.usuario_nome}</td>
                      <td>{h.fornecedor_nome}</td>
                      <td>{h.curso_nome}</td>
                      <td><span className="tag">{h.tipo_acao}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tela === 'fornecedores' && (
            <div className="panel">
               <h3>Cadastrar Parceiro</h3>
               <div className="row-inline">
                  <div className="field" style={{flex:2}}><label>Nome Empresa *</label><input value={novoFornecedor.nome} onChange={e=>setNovoFornecedor({...novoFornecedor, nome:e.target.value})}/></div>
                  <div className="field" style={{flex:1}}><label>Ramo</label><input placeholder="Ex: Construção" value={novoFornecedor.ramo} onChange={e=>setNovoFornecedor({...novoFornecedor, ramo:e.target.value})}/></div>
               </div>
               <div className="row-inline">
                  <div className="field"><label>Contato</label><input value={novoFornecedor.contato_nome} onChange={e=>setNovoFornecedor({...novoFornecedor, contato_nome:e.target.value})}/></div>
                  <div className="field"><label>E-mail *</label><input value={novoFornecedor.email} onChange={e=>setNovoFornecedor({...novoFornecedor, email:e.target.value})}/></div>
                  <div className="field"><label>Telefone</label><input value={novoFornecedor.telefone} onChange={e=>setNovoFornecedor({...novoFornecedor, telefone:e.target.value})}/></div>
               </div>
               <div className="row-inline">
                  <div className="field" style={{flex:2}}><label>Endereço Completo</label><input value={novoFornecedor.endereco} onChange={e=>setNovoFornecedor({...novoFornecedor, endereco:e.target.value})}/></div>
                  <button className="btn-add" style={{marginTop:24}} onClick={salvarFornecedor} title="Salvar"><Plus color="white"/></button>
               </div>
               
               <h3 style={{marginTop:30}}>Lista de Fornecedores</h3>
               <table className="std-table">
                 <thead><tr><th>Empresa</th><th>Contato</th><th>Endereço</th><th>Ação</th></tr></thead>
                 <tbody>
                   {fornecedores.map(f => (
                     <tr key={f.id}>
                       <td><strong>{f.nome || f.empresa}</strong><br/><small>{f.ramo}</small></td>
                       <td>{f.email}<br/><small>{f.telefone}</small></td>
                       <td>{f.endereco}</td>
                       <td><button className="btn-icon" onClick={()=>excluirItem('fornecedores', f.id)} style={{color:'red', border:'none', background:'none', cursor:'pointer'}}><Trash2 size={18}/></button></td>
                     </tr>
                   ))}
                 </tbody>
               </table>
            </div>
          )}

           {tela === 'materiais' && (
             <div className="panel">
                <h3>Catálogo de Materiais</h3>
                <div className="row-inline">
                  <div className="field" style={{flex:2}}>
                    <label>Nome do Item</label>
                    <input value={novoMaterial.nome} onChange={e=>setNovoMaterial({...novoMaterial, nome:e.target.value})}/>
                  </div>
                  <div className="field" style={{flex:1}}>
                    <label>Categoria</label>
                    <select value={novoMaterial.categoria} onChange={e=>setNovoMaterial({...novoMaterial, categoria:e.target.value})}>
                      <option>Consumo</option>
                      <option>Ferramentas</option>
                      <option>Didáticos</option>
                      <option>Geral</option>
                    </select>
                  </div>
                  <div className="field" style={{width: 80}}>
                    <label>Unid.</label>
                    <select value={novoMaterial.unidade} onChange={e=>setNovoMaterial({...novoMaterial, unidade:e.target.value})}>
                      <option value="un">Un</option>
                      <option value="cx">Cx</option>
                      <option value="pct">Pct</option>
                      <option value="m">m</option>
                    </select>
                  </div>
                  <button className="btn-add" style={{marginTop:24}} onClick={salvarMaterial}><Plus color="white"/></button>
                </div>
                <div className="list-grid">
                  {materiais.map(m => (
                    <div key={m.id} className="grid-item">
                      <div style={{flex:1}}><b>{m.nome}</b><br/><span className={`tag ${m.categoria}`}>{m.categoria}</span> <small>({m.unidade})</small></div>
                      <button onClick={()=>excluirItem('materiais', m.id)} style={{border:'none', background:'none', cursor:'pointer', color:'#999'}}><Trash2 size={16}/></button>
                    </div>
                  ))}
                </div>
             </div>
           )}

           {tela === 'cursos' && (
             <div className="panel">
               <h3>Gestão de Listas (Cursos)</h3>
               <div className="row-inline">
                 <div className="field"><label>Nome do Novo Curso / Lista</label><input value={novoCurso} onChange={e=>setNovoCurso(e.target.value)} placeholder="Ex: Eletricista 2025"/></div>
                 <button className="btn-add" style={{marginTop:24}} onClick={salvarCurso}><Plus color="white"/></button>
               </div>
               <div className="list-container" style={{marginTop:20}}>
                 {cursos.map(c => (<div key={c.id} className="simple-item" style={{display:'flex', justifyContent:'space-between', padding:15, borderBottom:'1px solid #eee'}}><span>{c.nome}</span><button onClick={()=>excluirItem('cursos', c.id)} style={{border:'none', background:'none', cursor:'pointer', color:'red'}}><Trash2 size={16}/></button></div>))}
               </div>
             </div>
           )}

           {tela === 'usuarios' && (
             <div className="panel">
               <h3>Controle de Usuários</h3>
               <div className="row-inline">
                 <div className="field"><label>Nome</label><input value={novoUsuario.nome} onChange={e=>setNovoUsuario({...novoUsuario, nome:e.target.value})}/></div>
                 <div className="field"><label>E-mail</label><input value={novoUsuario.email} onChange={e=>setNovoUsuario({...novoUsuario, email:e.target.value})}/></div>
                 <div className="field"><label>Senha</label><input value={novoUsuario.senha} onChange={e=>setNovoUsuario({...novoUsuario, senha:e.target.value})}/></div>
                 <div className="field" style={{maxWidth:100}}><label>Perfil</label><select value={novoUsuario.role} onChange={e=>setNovoUsuario({...novoUsuario, role:e.target.value})}><option value="user">Comum</option><option value="admin">Admin</option></select></div>
                 <button className="btn-add" style={{marginTop:24}} onClick={salvarUsuario}><Plus color="white"/></button>
               </div>
               <table className="std-table">
                 <thead><tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Ação</th></tr></thead>
                 <tbody>
                   {usuarios.map(u => (
                     <tr key={u.id}>
                       <td>{u.nome}</td>
                       <td>{u.email}</td>
                       <td>{u.role === 'admin' ? <span className="tag" style={{background:'red', color:'white'}}>ADMIN</span> : 'Comum'}</td>
                       <td><button onClick={()=>excluirItem('usuarios', u.id)} style={{border:'none', background:'none', cursor:'pointer', color:'red'}}><Trash2 size={16}/></button></td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
           )}
        </div>
      </main>
    </div>
  );
}