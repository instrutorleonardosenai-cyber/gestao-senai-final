import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { ShoppingCart, Package, Printer, BookOpen, Layers, Plus, Trash2, RefreshCw, Box, Lock, LogIn, User, Mail, Shield, AlertTriangle, Phone, BarChart3, PieChart, MapPin, CheckCircle, FileText } from 'lucide-react';
import './style.css';

// --- ⚠️ COLE SUA CHAVE AQUI DENTRO DAS ASPAS ---
const SUPABASE_URL = 'https://jqyyuktflhmxlqyponzt.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpxeXl1a3RmbGhteGxxeXBvbnp0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYxNTA0MDksImV4cCI6MjA4MTcyNjQwOX0.flzce5-pjOj5b8IAOBaFi7JlT476hbn1wDf7nMhVlfs'; 

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export default function App() {
  // --- ESTADOS DE LOGIN ---
  const [usuarioLogado, setUsuarioLogado] = useState(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginSenha, setLoginSenha] = useState('');
  const [erroLogin, setErroLogin] = useState('');

  // --- DADOS DO SISTEMA ---
  const [tela, setTela] = useState('pedido');
  const [loading, setLoading] = useState(false);
  const [msgSucesso, setMsgSucesso] = useState('');

  const [materiais, setMateriais] = useState([]);
  const [cursos, setCursos] = useState([]); 
  const [cursoItens, setCursoItens] = useState([]); 
  const [fornecedores, setFornecedores] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [historico, setHistorico] = useState([]); // Para o Dashboard

  // --- FORMULÁRIOS ---
  const [novoMaterial, setNovoMaterial] = useState({ nome: '', unidade: 'un', categoria: 'Consumo' });
  const [novoFornecedor, setNovoFornecedor] = useState({ nome: '', email: '', telefone: '', cidade: 'Presidente Prudente' });
  
  // --- PEDIDO ---
  const [cursoSelecionado, setCursoSelecionado] = useState('');
  const [fornecedorSelecionado, setFornecedorSelecionado] = useState('');
  const [multiplicador, setMultiplicador] = useState(1); // Duplicar ou Triplicar lista

  useEffect(() => {
    if (usuarioLogado) {
      carregarDados();
    }
  }, [usuarioLogado]);

  async function registrarLogAcesso(email) {
    await supabase.from('logs_acesso').insert([{ usuario_email: email }]);
  }

  async function carregarDados() {
    setLoading(true);
    const { data: mat } = await supabase.from('materiais').select('*').order('nome');
    const { data: cur } = await supabase.from('cursos').select('*').order('nome');
    const { data: ite } = await supabase.from('curso_itens').select('*');
    const { data: forn } = await supabase.from('fornecedores').select('*').order('nome');
    
    // Carregar dados extras apenas para Admin (Dashboard)
    if (usuarioLogado.role === 'admin') {
      const { data: usu } = await supabase.from('usuarios').select('*');
      const { data: hist } = await supabase.from('historico_pedidos').select('*').order('data_envio', { ascending: false });
      setUsuarios(usu || []);
      setHistorico(hist || []);
    }

    setMateriais(mat || []);
    setCursos(cur || []);
    setCursoItens(ite || []);
    setFornecedores(forn || []);
    setLoading(false);
  }

  async function handleLogin() {
    setLoading(true);
    setErroLogin('');
    const { data, error } = await supabase.from('usuarios').select('*').eq('email', loginEmail).eq('senha', loginSenha).single();

    if (error || !data) {
      setErroLogin('Verifique suas credenciais.');
      setLoading(false);
    } else {
      setUsuarioLogado(data);
      registrarLogAcesso(data.email);
      setLoading(false);
    }
  }

  async function salvarMaterial() {
    if (!novoMaterial.nome) return;
    await supabase.from('materiais').insert([novoMaterial]);
    setNovoMaterial({ nome: '', unidade: 'un', categoria: 'Consumo' });
    setMsgSucesso('Material salvo!');
    carregarDados();
    setTimeout(() => setMsgSucesso(''), 3000);
  }

  async function salvarFornecedor() {
    if (!novoFornecedor.nome) return;
    await supabase.from('fornecedores').insert([novoFornecedor]);
    setNovoFornecedor({ nome: '', email: '', telefone: '', cidade: 'Presidente Prudente' });
    setMsgSucesso('Fornecedor salvo!');
    carregarDados();
    setTimeout(() => setMsgSucesso(''), 3000);
  }

  // --- ENGENHARIA DO PEDIDO (COM CATEGORIAS E LOGS) ---
  async function enviarPedido(tipo) {
    if (!cursoSelecionado || !fornecedorSelecionado) return alert('Selecione Curso e Fornecedor');

    const cursoNome = cursos.find(c => c.id == cursoSelecionado)?.nome;
    const forn = fornecedores.find(f => f.id == fornecedorSelecionado);

    // 1. Gravar no Banco (Rastreabilidade)
    await supabase.from('historico_pedidos').insert([{
      usuario_nome: usuarioLogado.nome,
      usuario_email: usuarioLogado.email,
      fornecedor_nome: forn.nome,
      curso_nome: cursoNome,
      tipo_acao: tipo
    }]);

    // 2. Preparar Itens (Com multiplicador e Categorias)
    const itensDoCurso = cursoItens.filter(item => item.curso_id == cursoSelecionado);
    const categorias = { 'Ferramentas': [], 'Consumo': [], 'Didáticos': [], 'Geral': [] };
    
    itensDoCurso.forEach(item => {
      const mat = materiais.find(m => m.id === item.material_id);
      if (mat) {
        const cat = mat.categoria || 'Geral';
        // Aplica o multiplicador (duplicar/triplicar)
        const qtdFinal = item.quantidade * multiplicador;
        categorias[cat] = [...(categorias[cat] || []), { ...mat, qtd: qtdFinal }];
      }
    });

    // 3. Montar Texto do E-mail
    let corpoEmail = `Olá ${forn.nome},\n\nSolicito orçamento para o curso: ${cursoNome}\n`;
    if (multiplicador > 1) corpoEmail += `(ATENÇÃO: Quantidades multiplicadas por ${multiplicador}x)\n`;
    corpoEmail += `\n`;

    Object.keys(categorias).forEach(cat => {
      if (categorias[cat].length > 0) {
        corpoEmail += `--- ${cat.toUpperCase()} ---\n`;
        categorias[cat].forEach(item => {
          corpoEmail += `- ${item.qtd} ${item.unidade} de ${item.nome}\n`;
        });
        corpoEmail += `\n`;
      }
    });
    
    corpoEmail += `\nAtt,\n${usuarioLogado.nome}\nSENAI`;

    if (tipo === 'email') {
      window.open(`mailto:${forn.email}?subject=Pedido de Orçamento - SENAI&body=${encodeURIComponent(corpoEmail)}`);
      setMsgSucesso('Cliente de e-mail aberto e Log gravado!');
    } else {
      alert('Log gravado! (Função de impressão simulada)');
    }
    setTimeout(() => setMsgSucesso(''), 4000);
  }

  // --- TELA DE LOGIN ---
  if (!usuarioLogado) {
    return (
      <div className="login-container">
        <div className="login-box">
          <div style={{textAlign: 'center', marginBottom: 20}}><Lock size={48} color="#ce0000" /></div>
          <h2 style={{color: '#003366'}}>Gestão de Material</h2>
          <p style={{textAlign: 'center', color: '#666', fontSize: '0.9rem'}}>Acesso Restrito SENAI</p>
          
          <div className="form-group">
            <label>E-mail</label>
            <input type="email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} placeholder="admin@senai.br" />
          </div>
          <div className="form-group">
            <label>Senha</label>
            <input type="password" value={loginSenha} onChange={e => setLoginSenha(e.target.value)} placeholder="****" />
          </div>

          {erroLogin && <p className="error-msg">{erroLogin}</p>}
          <button className="btn-login" onClick={handleLogin}>{loading ? 'Carregando...' : 'ENTRAR'}</button>
          <div className="footer-credits">
            <p>Elaborado por Cleverson Leonardo dos Santos</p>
          </div>
        </div>
      </div>
    );
  }

  // --- PAINEL PRINCIPAL ---
  return (
    <div className="layout">
      <div className="sidebar">
        <div className="logo">📦 GESTÃO</div>
        <div className="user-info">
          <User size={16} />
          <div><p>{usuarioLogado.nome}</p><small>{usuarioLogado.role.toUpperCase()}</small></div>
        </div>
        <nav>
          <button className={tela === 'pedido' ? 'active' : ''} onClick={() => setTela('pedido')}><Printer size={18} /> Pedido</button>
          {usuarioLogado.role === 'admin' && (
            <button className={tela === 'dashboard' ? 'active' : ''} onClick={() => setTela('dashboard')}><BarChart3 size={18} /> Dashboard BI</button>
          )}
          <button className={tela === 'materiais' ? 'active' : ''} onClick={() => setTela('materiais')}><Box size={18} /> Catálogo</button>
          <button className={tela === 'cursos' ? 'active' : ''} onClick={() => setTela('cursos')}><Layers size={18} /> Cursos / Listas</button>
          {usuarioLogado.role === 'admin' && (
            <>
              <div className="menu-divisor">ADMIN</div>
              <button className={tela === 'usuarios' ? 'active' : ''} onClick={() => setTela('usuarios')}><Shield size={18} /> Usuários</button>
              <button className={tela === 'fornecedores' ? 'active' : ''} onClick={() => setTela('fornecedores')}><Package size={18} /> Fornecedores</button>
            </>
          )}
        </nav>
        <button className="btn-sair" onClick={() => setUsuarioLogado(null)}>➜ Sair</button>
      </div>

      <div className="main">
        <header>
          <h2>
            {tela === 'pedido' && 'Gerar Pedido'}
            {tela === 'dashboard' && 'Business Intelligence (BI)'}
            {tela === 'materiais' && 'Catálogo de Materiais'}
            {tela === 'cursos' && 'Gestão de Listas'}
            {tela === 'fornecedores' && 'Fornecedores Parceiros'}
          </h2>
          {msgSucesso && <div className="toast-success"><CheckCircle size={16}/> {msgSucesso}</div>}
        </header>

        <div className="content">
          
          {/* TELA DE PEDIDO (Com Multiplicador) */}
          {tela === 'pedido' && (
            <div className="card">
              <div className="form-row">
                <div className="col">
                  <label>1. Lista / Curso:</label>
                  <select value={cursoSelecionado} onChange={e => setCursoSelecionado(e.target.value)}>
                    <option value="">-- Selecione --</option>
                    {cursos.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                  </select>
                </div>
                <div className="col">
                  <label>2. Fornecedor:</label>
                  <select value={fornecedorSelecionado} onChange={e => setFornecedorSelecionado(e.target.value)}>
                    <option value="">-- Selecione --</option>
                    {fornecedores.map(f => <option key={f.id} value={f.id}>{f.nome}</option>)}
                  </select>
                </div>
              </div>
              
              <div className="form-row" style={{marginTop: 15, alignItems: 'center'}}>
                 <label>Multiplicar Quantidade?</label>
                 <div className="radio-group">
                    <button className={multiplicador===1 ? 'btn-toggle active' : 'btn-toggle'} onClick={()=>setMultiplicador(1)}>1x (Normal)</button>
                    <button className={multiplicador===2 ? 'btn-toggle active' : 'btn-toggle'} onClick={()=>setMultiplicador(2)}>2x (Dobrar)</button>
                    <button className={multiplicador===3 ? 'btn-toggle active' : 'btn-toggle'} onClick={()=>setMultiplicador(3)}>3x (Triplicar)</button>
                 </div>
              </div>

              <div className="actions-bar" style={{marginTop: 20}}>
                <button className="btn-primary" onClick={() => enviarPedido('email')}><Mail size={18} /> Enviar E-mail</button>
                <button className="btn-secondary" onClick={() => enviarPedido('impressao')}><Printer size={18} /> Gerar Impressão</button>
              </div>
            </div>
          )}

          {/* TELA DASHBOARD (BI) */}
          {tela === 'dashboard' && (
            <div className="dashboard-grid">
               <div className="kpi-card">
                  <h4>Pedidos Gerados</h4>
                  <h1>{historico.length}</h1>
                  <small>Total de envios</small>
               </div>
               <div className="kpi-card">
                  <h4>Catálogo</h4>
                  <h1>{materiais.length}</h1>
                  <small>Itens cadastrados</small>
               </div>
               <div className="kpi-card">
                  <h4>Parceiros</h4>
                  <h1>{fornecedores.length}</h1>
                  <small>Fornecedores ativos</small>
               </div>

               <div className="card full-width">
                 <h3>📋 Últimos Envios (Rastreabilidade)</h3>
                 <table className="data-table">
                   <thead><tr><th>Data</th><th>Usuário</th><th>Para</th><th>Curso</th><th>Ação</th></tr></thead>
                   <tbody>
                     {historico.slice(0, 5).map(h => (
                       <tr key={h.id}>
                         <td>{new Date(h.data_envio).toLocaleDateString()}</td>
                         <td>{h.usuario_nome}</td>
                         <td>{h.fornecedor_nome}</td>
                         <td>{h.curso_nome}</td>
                         <td><span className="badge badge-blue">{h.tipo_acao}</span></td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
            </div>
          )}

          {/* CADASTRO MATERIAL (Com Categoria) */}
          {tela === 'materiais' && (
            <div className="card">
              <div className="form-row">
                <input placeholder="Nome" value={novoMaterial.nome} onChange={e => setNovoMaterial({...novoMaterial, nome: e.target.value})} />
                <select value={novoMaterial.categoria} onChange={e => setNovoMaterial({...novoMaterial, categoria: e.target.value})}>
                  <option value="Ferramentas">Ferramentas</option>
                  <option value="Consumo">Mat. Consumo</option>
                  <option value="Didáticos">Rec. Didáticos</option>
                </select>
                <select value={novoMaterial.unidade} style={{width: 80}} onChange={e => setNovoMaterial({...novoMaterial, unidade: e.target.value})}>
                  <option value="un">Un</option><option value="cx">Cx</option><option value="pct">Pct</option>
                </select>
                <button className="btn-add" onClick={salvarMaterial}><Plus size={18}/></button>
              </div>
              <div className="list-container">
                {materiais.map(m => (
                   <div key={m.id} className="list-item">
                     <span>{m.nome}</span>
                     <span className={`badge ${m.categoria === 'Ferramentas' ? 'badge-blue' : m.categoria === 'Consumo' ? 'badge-green' : 'badge-orange'}`}>{m.categoria}</span>
                   </div>
                ))}
              </div>
            </div>
          )}

          {/* OUTRAS TELAS */}
          {tela === 'cursos' && <div className="card"><h3>Listas de Materiais</h3><p>Gestão de listas mantém o mesmo padrão.</p><div className="list-container">{cursos.map(c=><div key={c.id} className="list-item">{c.nome}</div>)}</div></div>}
          {tela === 'usuarios' && <div className="card"><h3>Usuários do Sistema</h3><div className="list-container">{usuarios.map(u=><div key={u.id} className="list-item">{u.nome} ({u.role})</div>)}</div></div>}
          {tela === 'fornecedores' && <div className="card"><div className="form-row"><input placeholder="Empresa" value={novoFornecedor.nome} onChange={e=>setNovoFornecedor({...novoFornecedor, nome: e.target.value})}/><input placeholder="Cidade" value={novoFornecedor.cidade} onChange={e=>setNovoFornecedor({...novoFornecedor, cidade: e.target.value})}/><button className="btn-add" onClick={salvarFornecedor}><Plus/></button></div><div className="list-container">{fornecedores.map(f=><div key={f.id} className="list-item">{f.nome} - {f.cidade}</div>)}</div></div>}

        </div>
      </div>
    </div>
  );
}