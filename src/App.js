import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { ShoppingCart, Package, Printer, BookOpen, Layers, Plus, Trash2, RefreshCw, Box, Lock, LogIn, User, Mail, Shield, AlertTriangle, Phone } from 'lucide-react';
import './style.css';

// --- ⚠️ COLE SUA CHAVE AQUI ---
const SUPABASE_URL = 'https://jqyyuktflhmxlqyponzt.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpxeXl1a3RmbGhteGxxeXBvbnp0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYxNTA0MDksImV4cCI6MjA4MTcyNjQwOX0.flzce5-pjOj5b8IAOBaFi7JlT476hbn1wDf7nMhVlfs'; 

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export default function App() {
  // --- LOGIN E PERMISSÕES ---
  const [usuarioLogado, setUsuarioLogado] = useState(null); // Objeto completo do usuário
  const [loginEmail, setLoginEmail] = useState('');   
  const [loginSenha, setLoginSenha] = useState('');
  const [erroLogin, setErroLogin] = useState('');

  // --- DADOS DO SISTEMA ---
  const [tela, setTela] = useState('pedido');
  const [loading, setLoading] = useState(false);
  
  const [materiais, setMateriais] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [cursoItens, setCursoItens] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [fornecedores, setFornecedores] = useState([]);

  // --- FORMULÁRIOS ---
  const [novoMat, setNovoMat] = useState({ sap: '', nome: '', unid: '', cod: '' }); // Com SAP
  const [novoCurso, setNovoCurso] = useState('');
  const [novoUsuario, setNovoUsuario] = useState({ nome: '', email: '', senha: '', role: 'user', telefone: '' });
  const [novoFornecedor, setNovoFornecedor] = useState({ empresa: '', contato_nome: '', email: '', telefone: '', local: '' });
  
  const [cursoSelecionado, setCursoSelecionado] = useState('');
  const [fornecedorSelecionado, setFornecedorSelecionado] = useState(''); // ID do fornecedor
  const [itemAdd, setItemAdd] = useState('');

  // --- FUNÇÃO DE LOGIN ---
  async function fazerLogin() {
    setLoading(true);
    setErroLogin('');
    
    // Busca usuário no banco que tenha esse email e senha
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('email', loginEmail)
      .eq('senha', loginSenha) // Em app real, usaríamos hash, mas aqui ok.
      .single();

    if (data) {
      setUsuarioLogado(data);
      buscarDados(data.role); // Carrega dados
    } else {
      setErroLogin('E-mail ou senha incorretos.');
    }
    setLoading(false);
  }

  // --- CARREGAR DADOS ---
  async function buscarDados(role) {
    setLoading(true);
    
    // 1. Materiais
    const { data: mats } = await supabase.from('materiais').select('*').order('nome');
    if (mats) setMateriais(mats);

    // 2. Cursos
    const { data: cur } = await supabase.from('cursos').select('*').order('nome');
    if (cur) {
      setCursos(cur);
      if (cur.length > 0 && !cursoSelecionado) setCursoSelecionado(cur[0].id);
    }

    // 3. Itens
    const { data: itens } = await supabase.from('curso_itens').select('*');
    if (itens) setCursoItens(itens);

    // 4. Fornecedores (Todos podem ver)
    const { data: forn } = await supabase.from('fornecedores').select('*').order('empresa');
    if (forn) setFornecedores(forn);

    // 5. Usuários (Só Admin vê)
    if (role === 'admin') {
      const { data: usrs } = await supabase.from('usuarios').select('*').order('nome');
      if (usrs) setUsuarios(usrs);
    }

    setLoading(false);
  }

  // --- AÇÕES DO BANCO DE DADOS ---

  // MATERIAIS (Com SAP)
  async function salvarMaterial() {
    if (!novoMat.nome) return;
    await supabase.from('materiais').insert([{ ...novoMat }]);
    setNovoMat({ sap: '', nome: '', unid: '', cod: '' });
    buscarDados(usuarioLogado.role);
  }
  async function excluirMaterial(id) {
    if (usuarioLogado.role !== 'admin') return alert('Apenas Admin pode excluir.');
    if(confirm('Excluir material?')) {
      await supabase.from('materiais').delete().eq('id', id);
      buscarDados(usuarioLogado.role);
    }
  }

  // CURSOS
  async function salvarCurso() {
    if (!novoCurso) return;
    await supabase.from('cursos').insert([{ nome: novoCurso }]);
    setNovoCurso('');
    buscarDados(usuarioLogado.role);
  }
  async function excluirCurso(id) {
    if (usuarioLogado.role !== 'admin') return alert('Apenas Admin pode excluir.');
    if(confirm('Excluir curso e lista?')) {
      await supabase.from('cursos').delete().eq('id', id);
      buscarDados(usuarioLogado.role);
    }
  }

  // USUÁRIOS (Só Admin)
  async function salvarUsuario() {
    if (!novoUsuario.nome || !novoUsuario.senha) return alert('Preencha nome e senha');
    await supabase.from('usuarios').insert([{ ...novoUsuario }]);
    setNovoUsuario({ nome: '', email: '', senha: '', role: 'user', telefone: '' });
    buscarDados('admin');
  }
  async function excluirUsuario(id) {
    if(confirm('Excluir usuário?')) {
      await supabase.from('usuarios').delete().eq('id', id);
      buscarDados('admin');
    }
  }

  // FORNECEDORES (Só Admin adiciona/exclui)
  async function salvarFornecedor() {
    if (!novoFornecedor.empresa) return;
    await supabase.from('fornecedores').insert([{ ...novoFornecedor }]);
    setNovoFornecedor({ empresa: '', contato_nome: '', email: '', telefone: '', local: '' });
    buscarDados(usuarioLogado.role);
  }
  async function excluirFornecedor(id) {
    if(confirm('Excluir fornecedor?')) {
      await supabase.from('fornecedores').delete().eq('id', id);
      buscarDados(usuarioLogado.role);
    }
  }

  // ITENS DA LISTA
  async function addItemAoCurso(cursoId) {
    if (!itemAdd) return;
    await supabase.from('curso_itens').insert([{ curso_id: cursoId, material_id: Number(itemAdd), qtd: 1 }]);
    buscarDados(usuarioLogado.role);
  }
  async function removerItem(id) {
    await supabase.from('curso_itens').delete().eq('id', id);
    buscarDados(usuarioLogado.role);
  }
  async function atualizarQtdItem(id, val) {
    await supabase.from('curso_itens').update({ qtd: val }).eq('id', id);
    // Atualiza localmente para rapidez
    const nova = cursoItens.map(i => i.id === id ? {...i, qtd: val} : i);
    setCursoItens(nova);
  }
  async function atualizarEstoque(id, val) {
    await supabase.from('materiais').update({ estoque: val }).eq('id', id);
    const nova = materiais.map(m => m.id === id ? {...m, estoque: val} : m);
    setMateriais(nova);
  }


  // --- RELATÓRIOS E EMAILS ---
  const itensCursoAtivo = cursoItens.filter(i => i.curso_id === Number(cursoSelecionado));
  
  // Piscar duplicados
  function ehDuplicado(matId) {
    return itensCursoAtivo.filter(i => i.material_id === matId).length > 1;
  }

  const relatorio = itensCursoAtivo.map(rel => {
    const mat = materiais.find(m => m.id === rel.material_id);
    if (!mat) return null;
    const comprar = rel.qtd - (mat.estoque || 0);
    return { ...mat, req: rel.qtd, comprar, duplicado: ehDuplicado(mat.id) };
  }).filter(i => i && i.comprar > 0);

  const dadosFornecedor = fornecedores.find(f => f.id === Number(fornecedorSelecionado));
  const nomeCurso = cursos.find(c => c.id === Number(cursoSelecionado))?.nome;

  function enviarEmail() {
    if (!dadosFornecedor || !dadosFornecedor.email) return alert('Selecione um fornecedor com e-mail cadastrado.');
    
    // Montar corpo do email
    let corpo = `Olá ${dadosFornecedor.contato_nome || 'Fornecedor'},\n\n`;
    corpo += `Gostaríamos de solicitar um orçamento para o SENAI (${nomeCurso}).\n\n`;
    corpo += `LISTA DE MATERIAIS:\n`;
    relatorio.forEach((item, idx) => {
      corpo += `${idx+1}. [SAP: ${item.sap}] ${item.nome} - Qtd: ${item.comprar} ${item.unid}\n`;
    });
    corpo += `\nSolicitante: ${usuarioLogado.nome}\nTel: ${usuarioLogado.telefone}\n`;
    corpo += `\nAguardo retorno.`;

    const assunto = `Solicitação de Orçamento - SENAI - ${nomeCurso}`;
    
    // Abre o cliente de email
    window.location.href = `mailto:${dadosFornecedor.email}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
    
    alert(`O gerenciador de e-mail será aberto para enviar a mensagem para ${dadosFornecedor.email}. \n\nLembre-se de anexar documentos oficiais se necessário.`);
  }

  // --- TELA DE LOGIN ---
  if (!usuarioLogado) {
    return (
      <div style={{height: '100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#003366'}}>
        <div style={{background:'white', padding:40, borderRadius:10, width:350, textAlign:'center'}}>
          <div style={{marginBottom:20}}><Lock size={50} color="#E30613"/></div>
          <h2 style={{color:'#003366'}}>Gestão de Material</h2>
          <p style={{color:'#666', fontSize:14}}>Acesso Restrito SENAI</p>
          
          <input className="input-login" placeholder="E-mail" value={loginEmail} onChange={e=>setLoginEmail(e.target.value)}/>
          <input className="input-login" type="password" placeholder="Senha" value={loginSenha} onChange={e=>setLoginSenha(e.target.value)} onKeyDown={e=>e.key==='Enter' && fazerLogin()}/>
          
          {erroLogin && <p style={{color:'red', fontSize:12}}>{erroLogin}</p>}
          
          <button onClick={fazerLogin} className="btn-login">ENTRAR</button>
          
          <div style={{marginTop:20, fontSize:11, color:'#aaa', borderTop:'1px solid #eee', paddingTop:10}}>
             <p>Login Padrão (Admin):<br/>admin@senai.br | 1234</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="layout">
      {/* MENU LATERAL */}
      <div className="sidebar no-print">
        <div className="logo">📦 GESTÃO</div> 
        
        <div style={{padding:'10px 20px', fontSize:12, color:'#ccc', borderBottom:'1px solid #444', marginBottom:10}}>
          <User size={12} style={{marginRight:5}}/> {usuarioLogado.nome} <br/>
          <span style={{color: usuarioLogado.role === 'admin' ? '#ffcc00' : '#aaa', textTransform:'uppercase', fontSize:10}}>
            {usuarioLogado.role === 'admin' ? '⭐ Administrador' : '👤 Usuário'}
          </span>
        </div>

        <div className={`menu-item ${tela==='pedido'?'active':''}`} onClick={()=>setTela('pedido')}> <Printer size={18}/> Pedido / Orçamento </div>
        <div className={`menu-item ${tela==='estoque'?'active':''}`} onClick={()=>setTela('estoque')}> <Package size={18}/> Almoxarifado </div>
        <div className={`menu-item ${tela==='cursos'?'active':''}`} onClick={()=>setTela('cursos')}> <BookOpen size={18}/> Cursos / Listas </div>
        <div className={`menu-item ${tela==='catalogo'?'active':''}`} onClick={()=>setTela('catalogo')}> <Layers size={18}/> Catálogo Geral </div>
        
        {/* MENU APENAS PARA ADMIN */}
        {usuarioLogado.role === 'admin' && (
          <>
            <div className="menu-divisor">ADMINISTRAÇÃO</div>
            <div className={`menu-item ${tela==='usuarios'?'active':''}`} onClick={()=>setTela('usuarios')}> <Shield size={18}/> Usuários </div>
            <div className={`menu-item ${tela==='fornecedores'?'active':''}`} onClick={()=>setTela('fornecedores')}> <Box size={18}/> Fornecedores </div>
          </>
        )}
        
        <div style={{marginTop:'auto', padding:'20px 0', borderTop:'1px solid #ffffff33'}}>
           <button onClick={()=>setUsuarioLogado(null)} style={{background:'transparent', border:'none', color:'white', cursor:'pointer', display:'flex', alignItems:'center', gap:5, fontSize:12}}> <LogIn size={14}/> Sair </button>
        </div>
      </div>

      <div className="main">
        
        {/* --- TELA: USUÁRIOS (ADMIN) --- */}
        {tela === 'usuarios' && (
          <div className="card">
            <h2>🛡️ Controle de Acesso (Membros)</h2>
            <div className="form-row">
              <input placeholder="Nome" value={novoUsuario.nome} onChange={e=>setNovoUsuario({...novoUsuario, nome:e.target.value})}/>
              <input placeholder="Email" value={novoUsuario.email} onChange={e=>setNovoUsuario({...novoUsuario, email:e.target.value})}/>
              <input placeholder="Senha" value={novoUsuario.senha} onChange={e=>setNovoUsuario({...novoUsuario, senha:e.target.value})}/>
              <input placeholder="Tel/Zap" value={novoUsuario.telefone} onChange={e=>setNovoUsuario({...novoUsuario, telefone:e.target.value})}/>
              <select value={novoUsuario.role} onChange={e=>setNovoUsuario({...novoUsuario, role:e.target.value})}>
                <option value="user">Usuário Comum</option>
                <option value="admin">Administrador</option>
              </select>
              <button className="btn btn-add" onClick={salvarUsuario}><Plus size={16}/></button>
            </div>
            <table>
              <thead><tr><th>Nome</th><th>Email</th><th>Perfil</th><th>Tel</th><th>Ação</th></tr></thead>
              <tbody>
                {usuarios.map(u => (
                  <tr key={u.id}>
                    <td>{u.nome}</td><td>{u.email}</td>
                    <td>{u.role==='admin'? '⭐ Admin' : 'Usuário'}</td>
                    <td>{u.telefone}</td>
                    <td><Trash2 size={16} color="red" onClick={()=>excluirUsuario(u.id)} style={{cursor:'pointer'}}/></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* --- TELA: FORNECEDORES (ADMIN) --- */}
        {tela === 'fornecedores' && (
          <div className="card">
            <h2>🚛 Cadastro de Fornecedores</h2>
            {usuarioLogado.role === 'admin' ? (
              <div className="form-row">
                <input placeholder="Empresa/Loja" value={novoFornecedor.empresa} onChange={e=>setNovoFornecedor({...novoFornecedor, empresa:e.target.value})}/>
                <input placeholder="Nome Contato" value={novoFornecedor.contato_nome} onChange={e=>setNovoFornecedor({...novoFornecedor, contato_nome:e.target.value})}/>
                <input placeholder="Email" value={novoFornecedor.email} onChange={e=>setNovoFornecedor({...novoFornecedor, email:e.target.value})}/>
                <input placeholder="Telefone" value={novoFornecedor.telefone} onChange={e=>setNovoFornecedor({...novoFornecedor, telefone:e.target.value})}/>
                <input placeholder="Local/Cidade" value={novoFornecedor.local} onChange={e=>setNovoFornecedor({...novoFornecedor, local:e.target.value})}/>
                <button className="btn btn-add" onClick={salvarFornecedor}><Plus size={16}/></button>
              </div>
            ) : <p>Somente administradores podem cadastrar fornecedores.</p>}
            
            <table>
              <thead><tr><th>Empresa</th><th>Contato</th><th>Email</th><th>Tel</th><th>Local</th><th>Ação</th></tr></thead>
              <tbody>
                {fornecedores.map(f => (
                  <tr key={f.id}>
                    <td>{f.empresa}</td><td>{f.contato_nome}</td><td>{f.email}</td><td>{f.telefone}</td><td>{f.local}</td>
                    <td>{usuarioLogado.role==='admin' && <Trash2 size={16} color="red" onClick={()=>excluirFornecedor(f.id)} style={{cursor:'pointer'}}/>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* --- TELA: CATÁLOGO (COM SAP) --- */}
        {tela === 'catalogo' && (
          <div className="card">
            <h2>🗂️ Catálogo Geral</h2>
            <div className="form-row">
              <input placeholder="SAP" style={{width:80}} value={novoMat.sap} onChange={e=>setNovoMat({...novoMat, sap:e.target.value})}/>
              <input placeholder="Nome Material" style={{flex:1}} value={novoMat.nome} onChange={e=>setNovoMat({...novoMat, nome:e.target.value})}/>
              <input placeholder="Unid" style={{width:60}} value={novoMat.unid} onChange={e=>setNovoMat({...novoMat, unid:e.target.value})}/>
              <button className="btn btn-add" onClick={salvarMaterial}><Plus size={16}/></button>
            </div>
            <table>
              <thead><tr><th>SAP</th><th>Material</th><th>Unid</th><th>Estoque</th><th>Ação</th></tr></thead>
              <tbody>
                {materiais.map(m => (
                  <tr key={m.id}>
                    <td>{m.sap}</td><td>{m.nome}</td><td>{m.unid}</td><td>{m.estoque}</td>
                    <td>{usuarioLogado.role==='admin' && <Trash2 size={16} color="red" onClick={()=>excluirMaterial(m.id)} style={{cursor:'pointer'}}/>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

         {/* --- TELA: CURSOS --- */}
         {tela === 'cursos' && (
          <div className="card">
            <h2>🎓 Cursos e Listas</h2>
            <div style={{display:'flex', gap:10, marginBottom:20}}>
              <input placeholder="Nome do Novo Curso..." style={{width:300}} value={novoCurso} onChange={e=>setNovoCurso(e.target.value)}/>
              <button className="btn" onClick={salvarCurso}>Criar Curso</button>
            </div>
            {cursos.map(c => (
              <div key={c.id} style={{border:'1px solid #ddd', padding:15, marginBottom:15, borderRadius:8}}>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                  <h3 style={{margin:0, color:'#003366'}}>{c.nome}</h3>
                  {usuarioLogado.role === 'admin' && <button onClick={()=>excluirCurso(c.id)} style={{background:'none', border:'none', cursor:'pointer'}}><Trash2 color="red" size={18}/></button>}
                </div>
                <table>
                  <tbody>
                    {cursoItens.filter(i=>i.curso_id===c.id).map(i => {
                      const m = materiais.find(mat => mat.id === i.material_id);
                      const duplicado = cursoItens.filter(x => x.curso_id === c.id && x.material_id === i.material_id).length > 1;
                      return (
                        <tr key={i.id} className={duplicado ? 'blink-row' : ''}>
                          <td style={duplicado ? {color:'red', fontWeight:'bold'} : {}}>
                            {duplicado && <AlertTriangle size={14} style={{marginRight:5}}/>}
                            {m?.nome} <small style={{color:'#999'}}>(SAP: {m?.sap})</small>
                          </td>
                          <td><input type="number" className="input-estoque" value={i.qtd} onChange={e=>atualizarQtdItem(i.id, e.target.value)}/> {m?.unid}</td>
                          <td><Trash2 size={16} color="red" style={{cursor:'pointer'}} onClick={()=>removerItem(i.id)}/></td>
                        </tr>
                      )
                    })}
                    <tr>
                      <td colSpan={3} style={{background:'#f9f9f9'}}>
                        <div style={{display:'flex', gap:10}}>
                          <select onChange={e=>setItemAdd(e.target.value)} style={{flex:1}}>
                            <option value="">Adicionar item...</option>
                            {materiais.map(m => <option key={m.id} value={m.id}>{m.nome}</option>)}
                          </select>
                          <button className="btn btn-small btn-add" onClick={()=>addItemAoCurso(c.id)}>+ Add</button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        )}

        {/* --- TELA: ESTOQUE --- */}
        {tela === 'estoque' && (
          <div className="card">
             <div style={{display:'flex', justifyContent:'space-between'}}>
              <h2>📦 Estoque Global</h2>
              <button className="btn btn-small" onClick={()=>buscarDados(usuarioLogado.role)}><RefreshCw size={14}/> Atualizar</button>
            </div>
            <table>
              <thead><tr><th>SAP</th><th>Material</th><th>Unid</th><th>Em Estoque</th></tr></thead>
              <tbody>
                {materiais.map(m => (
                  <tr key={m.id}>
                    <td>{m.sap}</td><td>{m.nome}</td><td>{m.unid}</td>
                    <td><input type="number" className={`input-estoque ${m.estoque>0?'bg-verde':''}`} value={m.estoque} onChange={e=>atualizarEstoque(m.id, e.target.value)}/></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* --- TELA: PEDIDO / ORÇAMENTO --- */}
        {tela === 'pedido' && (
          <div>
            <div className="card no-print">
              <h2>📝 Gerar Pedido / Orçamento</h2>
              <div style={{display:'flex', gap:20, background:'#eee', padding:20, borderRadius:8}}>
                <div style={{flex:1}}>
                  <label><strong>1. Selecionar Curso (Lista):</strong></label><br/>
                  <select style={{width:'100%', padding:8}} value={cursoSelecionado || ''} onChange={e=>setCursoSelecionado(e.target.value)}>
                    {cursos.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                  </select>
                </div>
                <div style={{flex:1}}>
                  <label><strong>2. Selecionar Fornecedor Cadastrado:</strong></label><br/>
                  <select style={{width:'100%', padding:8}} value={fornecedorSelecionado || ''} onChange={e=>setFornecedorSelecionado(e.target.value)}>
                    <option value="">-- Selecione --</option>
                    {fornecedores.map(f => <option key={f.id} value={f.id}>{f.empresa}</option>)}
                  </select>
                </div>
              </div>
              
              {/* STATUS DE ENVIO */}
              {dadosFornecedor && (
                <div style={{marginTop:20, padding:15, border:'1px solid #ccc', borderRadius:8, background:'white'}}>
                    <h4>📢 Central de Comunicação</h4>
                    <p><strong>Fornecedor:</strong> {dadosFornecedor.empresa} | <strong>Contato:</strong> {dadosFornecedor.contato_nome}</p>
                    <p><strong>Email:</strong> {dadosFornecedor.email} | <strong>Tel:</strong> {dadosFornecedor.telefone}</p>
                    
                    <div style={{display:'flex', gap:10, marginTop:15}}>
                        <button className="btn" onClick={enviarEmail} style={{background:'#007bff'}}>
                             <Mail size={16} style={{marginRight:5}}/> Enviar Pedido por E-mail
                        </button>
                        <button className="btn" onClick={()=>window.print()} style={{background:'#28a745'}}>
                             <Printer size={16} style={{marginRight:5}}/> Imprimir / Gerar PDF
                        </button>
                    </div>
                    <div style={{marginTop:10, fontSize:12, color:'#666'}}>
                        <p>ℹ️ Ao clicar em "Enviar por E-mail", o Outlook/Gmail abrirá automaticamente.</p>
                        {dadosFornecedor.telefone && <p>📞 Dica: Após enviar, avise no WhatsApp: <em>"Olá {dadosFornecedor.contato_nome}, acabei de enviar o pedido do SENAI por e-mail. Pode confirmar?"</em></p>}
                    </div>
                </div>
              )}
            </div>

            {/* ÁREA DE IMPRESSÃO */}
            <div className="print-area">
              <div style={{textAlign:'center', marginBottom:20, borderBottom:'2px solid #E30613', paddingBottom:10}}>
                <h1 style={{color:'#E30613', margin:0, fontSize:'24px'}}>SOLICITAÇÃO DE ORÇAMENTO</h1>
                <p style={{margin:5, fontSize:'14px'}}><strong>SENAI</strong> - Serviço Nacional de Aprendizagem Industrial</p>
                <p style={{margin:0, fontSize:'12px'}}>Presidente Prudente/SP</p>
              </div>

              <div style={{display:'flex', justifyContent:'space-between', marginBottom:20, fontSize:'12px'}}>
                <div style={{border:'1px solid #ccc', padding:10, borderRadius:4, width:'48%'}}>
                  <p style={{margin:'0 0 5px 0'}}><strong>PARA:</strong> {dadosFornecedor?.empresa || 'Fornecedor'}</p>
                  <p style={{margin:0}}>A/C: {dadosFornecedor?.contato_nome}</p>
                  <p style={{margin:0}}>{dadosFornecedor?.email}</p>
                </div>
                <div style={{border:'1px solid #ccc', padding:10, borderRadius:4, width:'48%', background:'#f9f9f9'}}>
                  <p style={{margin:'0 0 5px 0'}}><strong>RESPONSÁVEL:</strong> {usuarioLogado.nome}</p>
                  <p style={{margin:'0 0 5px 0'}}>Email: {usuarioLogado.email}</p>
                  <p style={{margin:0}}>Tel/Zap: {usuarioLogado.telefone}</p>
                </div>
              </div>

              <h3 style={{textAlign:'center', background:'#ddd', padding:5, margin:'0 0 10px 0'}}>LISTA DE MATERIAIS</h3>

              <table style={{borderCollapse:'collapse', width:'100%', fontSize:'12px'}}>
                <thead>
                  <tr style={{background:'#eee'}}>
                    <th style={{border:'1px solid #000', padding:5}}>Item</th>
                    <th style={{border:'1px solid #000', padding:5}}>Cód SAP</th>
                    <th style={{border:'1px solid #000', padding:5}}>Descrição / Especificação</th>
                    <th style={{border:'1px solid #000', padding:5}}>Unid</th>
                    <th style={{border:'1px solid #000', padding:5}}>Qtd</th>
                  </tr>
                </thead>
                <tbody>
                  {relatorio.length > 0 ? (
                    relatorio.map((item, idx) => (
                      <tr key={idx}>
                        <td style={{textAlign:'center', border:'1px solid #000', padding:5}}>{idx+1}</td>
                        <td style={{textAlign:'center', border:'1px solid #000', padding:5}}>{item.sap}</td>
                        <td style={{border:'1px solid #000', padding:5}}>{item.nome}</td>
                        <td style={{textAlign:'center', border:'1px solid #000', padding:5}}>{item.unid}</td>
                        <td style={{textAlign:'center', border:'1px solid #000', padding:5, fontWeight:'bold'}}>{item.comprar}</td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan={5} style={{textAlign:'center', padding:20}}>Nenhum item para compra.</td></tr>
                  )}
                </tbody>
              </table>
              
              <div style={{marginTop:30, fontSize:'11px', borderTop:'1px solid #ccc', paddingTop:10}}>
                <p><strong>OBSERVAÇÕES:</strong></p>
                <ul>
                  <li>Caso não tenha cadastro no SENAI, favor enviar dados bancários e CNPJ.</li>
                  <li>Não inserir valor de frete separado.</li>
                  <li>Aguardamos seu retorno.</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}