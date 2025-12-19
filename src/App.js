import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { ShoppingCart, Package, Printer, BookOpen, Layers, Plus, Trash2, RefreshCw, Box, Lock, LogIn } from 'lucide-react';
import './style.css';

// --- ⚠️ COLE SUA CHAVE ABAIXO (DENTRO DAS ASPAS) ---
const SUPABASE_URL = 'https://jqyyuktflhmxlqyponzt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_qLkygsx8y_NpPpm24m-HOw_mziCSoqm'; 

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export default function App() {
  // --- CONFIGURAÇÃO DA SENHA ---
  const [logado, setLogado] = useState(false);
  const [senhaInput, setSenhaInput] = useState('');
  const [erroSenha, setErroSenha] = useState(false);

  function entrarNoSistema() {
    // 👇 AQUI VOCÊ ESCOLHE A SENHA (está 'senai123')
    if (senhaInput === 'senai123') {
      setLogado(true);
    } else {
      setErroSenha(true);
    }
  }

  const [tela, setTela] = useState('pedido');
  const [loading, setLoading] = useState(false);
  const [materiais, setMateriais] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [cursoItens, setCursoItens] = useState([]);

  // FORMULÁRIOS
  const [novoMat, setNovoMat] = useState({ cod: '', nome: '', unid: '' });
  const [novoCurso, setNovoCurso] = useState('');
  const [cursoSelecionado, setCursoSelecionado] = useState('');
  const [fornecedor, setFornecedor] = useState('');
  const [itemAdd, setItemAdd] = useState('');

  // --- CARREGAR DADOS (SÓ SE ESTIVER LOGADO) ---
  useEffect(() => {
    if (logado) buscarDados(); 
  }, [logado]);

  async function buscarDados() {
    setLoading(true);
    const { data: mats } = await supabase.from('materiais').select('*').order('nome');
    if (mats) setMateriais(mats);

    const { data: cur } = await supabase.from('cursos').select('*').order('nome');
    if (cur) {
      setCursos(cur);
      if (cur.length > 0 && !cursoSelecionado) setCursoSelecionado(cur[0].id);
    }

    const { data: itens } = await supabase.from('curso_itens').select('*');
    if (itens) setCursoItens(itens);
    setLoading(false);
  }

  // --- FUNÇÕES DE BANCO ---
  async function salvarMaterial() {
    if (!novoMat.nome) return;
    const { error } = await supabase.from('materiais').insert([{ ...novoMat }]);
    if (error) alert('Erro: ' + error.message);
    else {
      setNovoMat({ cod: '', nome: '', unid: '' });
      buscarDados();
      alert('Material salvo!');
    }
  }

  async function salvarCurso() {
    if (!novoCurso) return;
    const { error } = await supabase.from('cursos').insert([{ nome: novoCurso }]);
    if (!error) { setNovoCurso(''); buscarDados(); }
  }

  async function addItemAoCurso(cursoId) {
    if (!itemAdd) return;
    await supabase.from('curso_itens').insert([{ curso_id: cursoId, material_id: Number(itemAdd), qtd: 1 }]);
    buscarDados();
  }

  async function removerItem(id) {
    if(confirm('Apagar item?')) {
      await supabase.from('curso_itens').delete().eq('id', id);
      buscarDados();
    }
  }

  async function atualizarEstoque(id, val) {
    const novaLista = materiais.map(m => m.id === id ? { ...m, estoque: val } : m);
    setMateriais(novaLista);
    await supabase.from('materiais').update({ estoque: val }).eq('id', id);
  }

  async function atualizarQtdItem(id, val) {
    const novaLista = cursoItens.map(i => i.id === id ? { ...i, qtd: val } : i);
    setCursoItens(novaLista);
    await supabase.from('curso_itens').update({ qtd: val }).eq('id', id);
  }

  // --- RELATÓRIO ---
  const itensCursoAtivo = cursoItens.filter(i => i.curso_id === Number(cursoSelecionado));
  const relatorio = itensCursoAtivo.map(rel => {
    const mat = materiais.find(m => m.id === rel.material_id);
    if (!mat) return null;
    const comprar = rel.qtd - (mat.estoque || 0);
    return { ...mat, req: rel.qtd, comprar };
  }).filter(i => i && i.comprar > 0);

  const nomeCurso = cursos.find(c => c.id === Number(cursoSelecionado))?.nome;

  // --- TELA DE LOGIN (BLOQUEIO) ---
  if (!logado) {
    return (
      <div style={{height: '100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#f0f2f5'}}>
        <div style={{background:'white', padding:40, borderRadius:10, boxShadow:'0 4px 12px rgba(0,0,0,0.1)', textAlign:'center', width:300}}>
          <div style={{marginBottom:20}}>
            <Lock size={48} color="#003366"/>
          </div>
          <h2 style={{color:'#003366', margin:'0 0 20px 0'}}>Acesso Restrito</h2>
          <input 
            type="password" 
            placeholder="Digite a Senha" 
            value={senhaInput}
            onChange={e => {setSenhaInput(e.target.value); setErroSenha(false)}}
            style={{width:'100%', padding:10, marginBottom:10, borderRadius:4, border: erroSenha ? '1px solid red' : '1px solid #ccc'}}
            onKeyDown={(e) => e.key === 'Enter' && entrarNoSistema()}
          />
          {erroSenha && <p style={{color:'red', fontSize:12, margin:'0 0 10px 0'}}>Senha incorreta.</p>}
          <button 
            onClick={entrarNoSistema}
            style={{width:'100%', padding:10, background:'#003366', color:'white', border:'none', borderRadius:4, cursor:'pointer', fontWeight:'bold'}}>
            ENTRAR NO SISTEMA
          </button>
        </div>
      </div>
    )
  }

  // --- TELA PRINCIPAL DO SISTEMA ---
  return (
    <div className="layout">
      {/* MENU LATERAL */}
      <div className="sidebar no-print">
        {/* 👇 AQUI ESTÁ O NOVO NOME 👇 */}
        <div className="logo">📦 GESTÃO DE MATERIAL</div> 
        
        <div className={`menu-item ${tela==='pedido'?'active':''}`} onClick={()=>setTela('pedido')}> <Printer size={18}/> Gerar Pedido </div>
        <div className={`menu-item ${tela==='estoque'?'active':''}`} onClick={()=>setTela('estoque')}> <Package size={18}/> Almoxarifado </div>
        <div style={{borderTop:'1px solid #ffffff33', margin:'10px 0'}}></div>
        <div className={`menu-item ${tela==='cursos'?'active':''}`} onClick={()=>setTela('cursos')}> <BookOpen size={18}/> Cursos / Listas </div>
        <div className={`menu-item ${tela==='catalogo'?'active':''}`} onClick={()=>setTela('catalogo')}> <Layers size={18}/> Catálogo Geral </div>
        
        <div style={{marginTop:'auto', padding:'20px 0', borderTop:'1px solid #ffffff33'}}>
           <button onClick={()=>setLogado(false)} style={{background:'transparent', border:'none', color:'white', cursor:'pointer', display:'flex', alignItems:'center', gap:5, fontSize:12}}>
             <LogIn size={14}/> Sair / Logout
           </button>
        </div>
      </div>

      <div className="main">
        {/* CONTEÚDO DAS TELAS (IGUAL AO ANTERIOR) */}
        {tela === 'catalogo' && (
          <div className="card">
            <h2>🗂️ Catálogo Geral</h2>
            <div style={{display:'flex', gap:10, background:'#eee', padding:15, borderRadius:8, marginBottom:20}}>
              <input placeholder="Cód" style={{width:80}} value={novoMat.cod} onChange={e=>setNovoMat({...novoMat, cod:e.target.value})}/>
              <input placeholder="Material" style={{flex:1}} value={novoMat.nome} onChange={e=>setNovoMat({...novoMat, nome:e.target.value})}/>
              <input placeholder="Unid" style={{width:60}} value={novoMat.unid} onChange={e=>setNovoMat({...novoMat, unid:e.target.value})}/>
              <button className="btn btn-add" onClick={salvarMaterial}><Plus size={16}/> Salvar</button>
            </div>
            <table>
              <thead><tr><th>Cód</th><th>Material</th><th>Unid</th><th>Estoque</th></tr></thead>
              <tbody>
                {materiais.map(m => (
                  <tr key={m.id}><td>{m.cod}</td><td>{m.nome}</td><td>{m.unid}</td><td>{m.estoque}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tela === 'cursos' && (
          <div className="card">
            <h2>🎓 Cursos e Listas</h2>
            <div style={{display:'flex', gap:10, marginBottom:20}}>
              <input placeholder="Nome do Novo Curso..." style={{width:300}} value={novoCurso} onChange={e=>setNovoCurso(e.target.value)}/>
              <button className="btn" onClick={salvarCurso}>Criar Curso</button>
            </div>
            {cursos.map(c => (
              <div key={c.id} style={{border:'1px solid #ddd', padding:15, marginBottom:15, borderRadius:8}}>
                <h3 style={{margin:0, color:'#003366'}}>{c.nome}</h3>
                <table>
                  <tbody>
                    {cursoItens.filter(i=>i.curso_id===c.id).map(i => {
                      const m = materiais.find(mat => mat.id === i.material_id);
                      return (
                        <tr key={i.id}>
                          <td>{m?.nome}</td>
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

        {tela === 'estoque' && (
          <div className="card">
            <div style={{display:'flex', justifyContent:'space-between'}}>
              <h2>📦 Estoque Global</h2>
              <button className="btn btn-small" onClick={buscarDados}><RefreshCw size={14}/> Atualizar</button>
            </div>
            <table>
              <thead><tr><th>Material</th><th>Unid</th><th>Em Estoque</th></tr></thead>
              <tbody>
                {materiais.map(m => (
                  <tr key={m.id}>
                    <td>{m.nome}</td><td>{m.unid}</td>
                    <td><input type="number" className={`input-estoque ${m.estoque>0?'bg-verde':''}`} value={m.estoque} onChange={e=>atualizarEstoque(m.id, e.target.value)}/></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tela === 'pedido' && (
          <div>
            <div className="card no-print">
              <h2>📝 Gerar Pedido</h2>
              <div style={{display:'flex', gap:20, background:'#eee', padding:20, borderRadius:8}}>
                <div style={{flex:1}}>
                  <label><strong>Curso:</strong></label><br/>
                  <select style={{width:'100%', padding:8}} value={cursoSelecionado || ''} onChange={e=>setCursoSelecionado(e.target.value)}>
                    {cursos.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                  </select>
                </div>
                <div style={{flex:1}}>
                  <label><strong>Fornecedor:</strong></label><br/>
                  <input style={{width:'100%', padding:8}} value={fornecedor} onChange={e=>setFornecedor(e.target.value)}/>
                </div>
              </div>
              <br/>
              <button className="btn" onClick={()=>window.print()}><Printer/> IMPRIMIR</button>
            </div>

            <div className="print-area">
              <div style={{textAlign:'center', marginBottom:30}}>
                <h1 style={{color:'#E30613', margin:0}}>SOLICITAÇÃO DE ORÇAMENTO</h1>
                <p><strong>GESTÃO DE MATERIAL</strong> - Presidente Prudente/SP</p>
              </div>
              <div style={{border:'1px solid #ccc', padding:15, marginBottom:20}}>
                <p><strong>Fornecedor: {fornecedor}</strong></p>
                <p>Ref: Lista de Materiais para o curso <strong>{nomeCurso}</strong></p>
                <hr/>
                <p>Favor enviar cotação com impostos inclusos e dados cadastrais completos.</p>
              </div>
              <table style={{border:'1px solid #000'}}>
                <thead>
                  <tr style={{background:'#ccc'}}>
                    <th style={{border:'1px solid #000', color:'black'}}>Item</th>
                    <th style={{border:'1px solid #000', color:'black'}}>Descrição</th>
                    <th style={{border:'1px solid #000', color:'black'}}>Unid</th>
                    <th style={{border:'1px solid #000', color:'black'}}>Qtd Compra</th>
                  </tr>
                </thead>
                <tbody>
                  {relatorio.length > 0 ? (
                    relatorio.map((item, idx) => (
                      <tr key={idx}>
                        <td style={{textAlign:'center', border:'1px solid #000'}}>{idx+1}</td>
                        <td style={{border:'1px solid #000'}}>{item.nome} ({item.cod})</td>
                        <td style={{textAlign:'center', border:'1px solid #000'}}>{item.unid}</td>
                        <td style={{textAlign:'center', border:'1px solid #000', fontWeight:'bold'}}>{item.comprar}</td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan={4} style={{textAlign:'center', padding:20}}>Estoque suficiente.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}