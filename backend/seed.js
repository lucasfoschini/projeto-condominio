const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'database.db');
const db = new sqlite3.Database(DB_PATH);

function dbRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function dbAll(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

async function seed() {
  console.log('🌱 Iniciando ingestão de dados...');

  try {
    // 1. Unidades
    console.log('🏢 Inserindo unidades...');
    const unidadesData = [];
    for (let andar = 1; andar <= 5; andar++) {
      for (let num = 1; num <= 4; num++) {
        unidadesData.push({ numero: `${andar}0${num}`, andar, descricao: `Apartamento ${andar}0${num} Padrão` });
      }
    }
    
    // Check se já tem unidades para não duplicar
    const qtdUnidades = await dbAll('SELECT COUNT(*) as c FROM unidades');
    if (qtdUnidades[0].c === 0) {
      for (const u of unidadesData) {
        await dbRun('INSERT INTO unidades (numero, andar, descricao) VALUES (?, ?, ?)', [u.numero, u.andar, u.descricao]);
      }
      console.log('✅ 20 unidades inseridas.');
    } else {
      console.log('⚠️ Unidades já existem, pulando...');
    }

    // 2. Condôminos
    console.log('👥 Inserindo condôminos...');
    const senhaHash = await bcrypt.hash('senha123', 10);
    const usuariosData = [
      { nome: 'João Síndico', email: 'sindico@condominio.com', papel: 'SINDICO', unidade: '101', veiculos: 2 },
      { nome: 'Maria Subsíndica', email: 'subsindico@condominio.com', papel: 'SUBSINDICO', unidade: '102', veiculos: 1 },
      { nome: 'Carlos Silva', email: 'carlos@email.com', papel: 'CONDOMINO', unidade: '201', veiculos: 1 },
      { nome: 'Ana Souza', email: 'ana@email.com', papel: 'CONDOMINO', unidade: '202', veiculos: 2 },
      { nome: 'Roberto Alves', email: 'roberto@email.com', papel: 'CONDOMINO', unidade: '203', veiculos: 0 },
      { nome: 'Fernanda Lima', email: 'fernanda@email.com', papel: 'CONDOMINO', unidade: '301', veiculos: 2 },
      { nome: 'Pedro Costa', email: 'pedro@email.com', papel: 'CONDOMINO', unidade: '302', veiculos: 1 },
      { nome: 'Julia Mendes', email: 'julia@email.com', papel: 'CONDOMINO', unidade: '401', veiculos: 3 },
      { nome: 'Marcos Paulo', email: 'marcos@email.com', papel: 'CONDOMINO', unidade: '402', veiculos: 1 },
      { nome: 'Luciana Gomes', email: 'luciana@email.com', papel: 'CONDOMINO', unidade: '501', veiculos: 2 },
    ];

    const qtdUsuarios = await dbAll("SELECT COUNT(*) as c FROM usuarios WHERE papel != 'ADMIN'");
    if (qtdUsuarios[0].c === 0) {
      for (const u of usuariosData) {
        const unidadeRecord = await dbAll('SELECT id FROM unidades WHERE numero = ?', [u.unidade]);
        const unidadeId = unidadeRecord.length > 0 ? unidadeRecord[0].id : null;
        await dbRun(
          'INSERT INTO usuarios (nome, email, senha_hash, papel, unidade_id, num_veiculos) VALUES (?, ?, ?, ?, ?, ?)',
          [u.nome, u.email, senhaHash, u.papel, unidadeId, u.veiculos]
        );
      }
      console.log('✅ 10 condôminos/síndicos inseridos. (Senha padrão: senha123)');
    } else {
      console.log('⚠️ Usuários já existem, pulando...');
    }

    // 3. Garagens
    console.log('🚗 Inserindo garagens...');
    const garagensData = [
      { numero: 'V1', tipo: 'FIXA' },
      { numero: 'V2', tipo: 'FIXA' },
      { numero: 'V3', tipo: 'PRE_DETERMINADA' },
      { numero: 'V4', tipo: 'PRE_DETERMINADA' },
      { numero: 'V5', tipo: 'PRE_DETERMINADA' },
      { numero: 'V6', tipo: 'PRE_DETERMINADA' },
      { numero: 'V7', tipo: 'SORTEIO' },
      { numero: 'V8', tipo: 'SORTEIO' },
      { numero: 'V9', tipo: 'SORTEIO' },
      { numero: 'V10', tipo: 'SORTEIO' },
      { numero: 'V11', tipo: 'SORTEIO' },
      { numero: 'V12', tipo: 'SORTEIO' },
      { numero: 'V13', tipo: 'SORTEIO' },
      { numero: 'V14', tipo: 'SORTEIO' },
      { numero: 'V15', tipo: 'SORTEIO' },
    ];

    const qtdGaragens = await dbAll('SELECT COUNT(*) as c FROM garagens');
    if (qtdGaragens[0].c === 0) {
      for (const g of garagensData) {
        await dbRun('INSERT INTO garagens (numero, tipo) VALUES (?, ?)', [g.numero, g.tipo]);
      }
      console.log('✅ 15 garagens inseridas.');
      
      // Atribuir as FIXAS para Síndico e Subsíndico
      const sindico = await dbAll("SELECT id FROM usuarios WHERE papel = 'SINDICO'");
      const subsindico = await dbAll("SELECT id FROM usuarios WHERE papel = 'SUBSINDICO'");
      
      if (sindico.length > 0) {
        await dbRun("UPDATE garagens SET usuario_id = ? WHERE numero = 'V1'", [sindico[0].id]);
      }
      if (subsindico.length > 0) {
        await dbRun("UPDATE garagens SET usuario_id = ? WHERE numero = 'V2'", [subsindico[0].id]);
      }
      console.log('✅ Garagens V1 e V2 atribuídas ao Síndico e Subsíndico.');

    } else {
      console.log('⚠️ Garagens já existem, pulando...');
    }

    // 4. Utensílios
    console.log('🍽️ Inserindo utensílios...');
    const utensiliosData = [
      { nome: 'Jogo de Talheres (100 pcs)', quantidade: 1, estado: 'DISPONIVEL', observacao: 'Prata' },
      { nome: 'Pratos Fundos', quantidade: 50, estado: 'DISPONIVEL', observacao: 'Porcelana branca' },
      { nome: 'Pratos Rasos', quantidade: 50, estado: 'DISPONIVEL', observacao: 'Porcelana branca' },
      { nome: 'Copos de Vidro', quantidade: 100, estado: 'DISPONIVEL', observacao: '300ml' },
      { nome: 'Panela de Pressão Industrial', quantidade: 1, estado: 'EMPRESTADO', observacao: '20 Litros' },
      { nome: 'Liquidificador Industrial', quantidade: 1, estado: 'DISPONIVEL', observacao: 'Falta a tampa pequena' },
      { nome: 'Churrasqueira Portátil', quantidade: 2, estado: 'MANUTENCAO', observacao: 'Grelha enferrujada' },
      { nome: 'Mesas de Plástico', quantidade: 20, estado: 'DISPONIVEL', observacao: 'Brancas' },
      { nome: 'Cadeiras de Plástico', quantidade: 80, estado: 'DISPONIVEL', observacao: 'Brancas' },
      { nome: 'Freezer Horizontal', quantidade: 1, estado: 'DISPONIVEL', observacao: '2 portas' }
    ];

    const qtdUtensilios = await dbAll('SELECT COUNT(*) as c FROM utensilios');
    if (qtdUtensilios[0].c === 0) {
      for (const u of utensiliosData) {
        await dbRun('INSERT INTO utensilios (nome, quantidade, estado, observacao) VALUES (?, ?, ?, ?)', [u.nome, u.quantidade, u.estado, u.observacao]);
      }
      console.log('✅ 10 tipos de utensílios inseridos.');
    } else {
      console.log('⚠️ Utensílios já existem, pulando...');
    }

    console.log('\n🎉 Ingestão concluída com sucesso!');
  } catch (error) {
    console.error('❌ Erro durante a ingestão:', error);
  } finally {
    db.close();
  }
}

seed();
