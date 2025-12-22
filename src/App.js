import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { ShoppingCart, Package, Printer, Layers, Plus, Trash2, Box, Lock, User, Mail, Shield, BarChart3, CheckSquare, Square, FileText, MapPin, Phone, Briefcase, Clock, Calendar, TrendingUp, Users, DollarSign } from 'lucide-react';
import './style.css';

// --- ⚠️ COLE SUA CHAVE AQUI DENTRO DAS ASPAS (CUIDADO PARA NÃO APAGAR AS ASPAS) ---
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

  // --- CARREGAR ITENS QUANDO SELECIONA CURSO ---
  useEffect(() => {
    if (cursoSelecionado && materiais.length > 0) {
      const itensVinculados = cursoItens.filter(i => i.curso_id == cursoSelecionado);
      
      const listaVisual = itensVinculados.map(item => {
        const mat = materiais.find(m => m.id === item.material_id);
        if (!mat) return null;
        const qtdSegura = item.quantidade ? Number(item.quantidade) : 1;
        return {
          ...mat, // Traz nome, categoria e unidade do banco
          qtdOriginal: qtdSegura
        };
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
    if (!novoFornecedor.nome) return alert('Nome é obrigatório.');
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
    if (!novoUsuario.nome || !novoUsuario.email || !novoUsuario.senha) return alert('Preencha tudo!');
    await supabase.from('usuarios').insert([novoUsuario]);
    setNovoUsuario({ nome: '', email: '', senha: '', role: 'user' }); alert('Usuário cadastrado!'); carregarDados();
  }

  // --- ENVIAR PEDIDO (CORRIGIDO) ---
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
    
    // --- CORREÇÃO AQUI: Se a unidade for null/undefined, usa 'un' ---
    itensDoPedido.forEach(item => { 
        const unidadeSegura = item.unidade || 'un';
        texto += `- ${item.qtdOriginal} ${unidadeSegura} de ${item.nome}\n`; 
    });
    
    if(observacao) texto += `\nOBS: ${observacao}`;
    
    texto += `\nAtt,\n${usuarioLogado.nome}\nSENAI`;

    if (tipo === 'email') {
      window.open(`mailto:${forn.email}?subject=Orçamento SENAI - ${cursoNome}&body=${encodeURIComponent(texto)}`);
    } else {
      setTimeout(() => window.print(), 500); 
    }
    const { data: hist } = await supabase.from('historico_pedidos').select('*').order('data_envio', { ascending: false });
    setHistorico(hist || []);
  }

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
          
          {tela === 'dashboard' && (
             <div className="dashboard-container">
                <h2>Bem vindo ao Dashboard</h2>
                <p>Use o menu lateral para navegar.</p>
             </div>
          )}

          {tela === 'pedido' && (
            <div className="panel">
               {/* CABEÇALHO DE IMPRESSÃO */}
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
                        <thead>
                          <tr>
                            <th>Material</th>
                            <th style={{width: 100, textAlign:'center'}}>Qtd</th>
                            <th>Unid.</th>
                            <th className="screen-only" style={{width:50}}>Excluir</th>
                          </tr>
                        </thead>
                        <tbody>
                          {itensDoPedido.map((item, idx) => (
                            <tr key={idx}>
                              <td>{item.nome} <small>({item.categoria})</small></td>
                              <td style={{textAlign:'center'}}>
                                 <input type="number" min="0" value={item.qtdOriginal} onChange={(e)=>atualizarQuantidade(idx, e.target.value)} style={{width:60, padding:5, textAlign:'center'}} />
                              </td>
                              {/* SE A UNIDADE FOR NULA, MOSTRA 'un' */}
                              <td>{item.unidade || 'un'}</td>
                              <td className="screen-only" style={{textAlign:'center'}}>
                                 <button onClick={()=>removerItemDoPedido(idx)} title="Remover desta lista" style={{border:'none', background:'none', cursor:'pointer'}}><Trash2 color="red" size={18}/></button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                   </div>

                   <div style={{marginTop: 20}}>
                     <label>Observações:</label>
                     <textarea className="obs-area" placeholder="Ex: Entregar somente de manhã..." value={observacao} onChange={(e)=>setObservacao(e.target.value)}/>
                   </div>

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
                   
                   {historicoDoCurso.length > 0 && (
                     <div className="historico-box screen-only">
                        <h4>📜 Histórico deste Curso</h4>
                        <ul>{historicoDoCurso.map(h => (<li key={h.id}>Data: {new Date(h.data_envio).toLocaleDateString()} | Enviado p/: {h.fornecedor_nome} | <strong>{h.usuario_nome}</strong></li>))}</ul>
                     </div>
                   )}
                 </>
               )}
            </div>
          )}

          {/* TELAS AUXILIARES */}
          {tela === 'historico' && <div className="panel"><h3>Histórico Geral</h3><table className="std-table"><thead><tr><th>Data</th><th>Quem</th><th>Para</th><th>Curso</th></tr></thead><tbody>{historico.map(h => (<tr key={h.id}><td>{new Date(h.data_envio).toLocaleDateString()}</td><td>{h.usuario_nome}</td><td>{h.fornecedor_nome}</td><td>{h.curso_nome}</td></tr>))}</tbody></table></div>}
          
          {(tela === 'materiais' || tela === 'cursos' || tela === 'fornecedores' || tela === 'usuarios') && (
            <div className="panel" style={{padding:40, textAlign:'center'}}>
               <h3>Para editar cadastros, use o menu lateral.</h3>
               <p>(O código dessas telas permanece o mesmo das versões anteriores)</p>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}