const bcrypt = require('bcryptjs');
const usuarioRepository = require('../../../infrastructure/repositories/UsuarioRepository');
const unidadeRepository = require('../../../infrastructure/repositories/UnidadeRepository');
const garagemRepository = require('../../../infrastructure/repositories/GaragemRepository');
const chatRepository = require('../../../infrastructure/repositories/ChatRepository');

// Fisher-Yates shuffle
function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const condominoUseCases = {
  async listar() { return usuarioRepository.findCondominos(); },
  async listarTodos() { return usuarioRepository.findAll(); },

  async criar({ nome, email, senha, papel, unidade_id, num_veiculos, garagem_id }) {
    if (!nome || !email || !senha) throw { status: 400, message: 'Nome, email e senha são obrigatórios' };
    const emailExiste = await usuarioRepository.findByEmail(email);
    if (emailExiste) throw { status: 400, message: 'Email já cadastrado' };
    if (unidade_id) {
      const unidade = await unidadeRepository.findById(unidade_id);
      if (!unidade) throw { status: 400, message: 'Unidade não encontrada' };
    }
    const senha_hash = await bcrypt.hash(senha, 10);
    const novoUsuario = await usuarioRepository.create({ nome, email, senha_hash, papel: papel || 'CONDOMINO', unidade_id, num_veiculos: num_veiculos || 1 });
    
    if ((papel || 'CONDOMINO') === 'CONDOMINO' && (num_veiculos || 1) === 1 && garagem_id) {
      await garagemRepository.atribuir(garagem_id, novoUsuario.id);
    }
    return novoUsuario;
  },

  async atualizar(id, { nome, email, senha, papel, unidade_id, num_veiculos, garagem_id }) {
    const existente = await usuarioRepository.findById(id);
    if (!existente) throw { status: 404, message: 'Condômino não encontrado' };
    const emailDuplicado = await usuarioRepository.findByEmail(email);
    if (emailDuplicado && emailDuplicado.id !== Number(id)) throw { status: 400, message: 'Email já cadastrado' };
    if (senha) {
      const senha_hash = await bcrypt.hash(senha, 10);
      await usuarioRepository.updateSenha(id, senha_hash);
    }
    const atualizado = await usuarioRepository.update(id, { nome, email, papel: papel || existente.papel, unidade_id, num_veiculos: num_veiculos ?? 1 });

    const papelAtual = papel || existente.papel;
    const veiculosAtuais = num_veiculos ?? existente.num_veiculos;
    
    if (papelAtual === 'CONDOMINO') {
      if (veiculosAtuais === 1) {
        if (garagem_id !== undefined) {
          await garagemRepository.liberarPorUsuario(id);
          if (garagem_id) await garagemRepository.atribuir(garagem_id, id);
        }
      } else {
        await garagemRepository.liberarPorUsuario(id);
      }
    }
    return atualizado;
  },

  async remover(id) {
    const existente = await usuarioRepository.findById(id);
    if (!existente) throw { status: 404, message: 'Condômino não encontrado' };
    if (existente.papel === 'ADMIN') throw { status: 403, message: 'Não é possível remover o administrador' };
    return usuarioRepository.delete(id);
  },

  async realizarSorteio(realizadoPorId) {
    const todos = await usuarioRepository.findCondominos();
    const elegiveis = todos.filter(u => u.num_veiculos >= 2 && !u.garagens_numeros);
    const garagens = await garagemRepository.findDisponivelParaSorteio();

    if (elegiveis.length === 0) throw { status: 400, message: 'Nenhum condômino elegível (2+ veículos sem garagem)' };
    if (garagens.length === 0) throw { status: 400, message: 'Nenhuma garagem disponível para sorteio' };

    const elegiveisEmbaralhados = shuffle(elegiveis);
    const resultado = [];
    const semGaragem = [];

    let garageIndex = 0;

    for (const condomino of elegiveisEmbaralhados) {
      const qtdNecessaria = condomino.num_veiculos;
      const assigned = [];
      
      // Enquanto precisar de vagas e ainda houver vagas disponíveis no banco
      while (assigned.length < qtdNecessaria && garageIndex < garagens.length) {
        const garagem = garagens[garageIndex++];
        await garagemRepository.atribuir(garagem.id, condomino.id);
        assigned.push(garagem.numero);
      }

      if (assigned.length > 0) {
        resultado.push({ 
          condomino: { id: condomino.id, nome: condomino.nome }, 
          garagens: assigned 
        });
      } else {
        semGaragem.push({ id: condomino.id, nome: condomino.nome });
      }
    }

    const dados = { atribuicoes: resultado, sem_garagem: semGaragem };
    await garagemRepository.saveSorteio({ resultado_json: dados, realizado_por: realizadoPorId });
    return dados;
  },

  async getDashboardStats() {
    const roles = await usuarioRepository.countByRole();
    const unidades = await unidadeRepository.count();
    const garagens = await garagemRepository.count();
    const garagensDisponiveis = await garagemRepository.countDisponiveis();
    const mensagens = await chatRepository.count();
    return {
      roles,
      unidades: unidades?.total || 0,
      garagens: garagens?.total || 0,
      garagensDisponiveis: garagensDisponiveis?.total || 0,
      mensagens: mensagens?.total || 0
    };
  }
};

module.exports = condominoUseCases;
