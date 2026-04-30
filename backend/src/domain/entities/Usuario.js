// Entidade pura — sem dependência de framework ou banco
class Usuario {
  constructor({ id, nome, email, papel, unidade_id, num_veiculos, created_at }) {
    this.id = id;
    this.nome = nome;
    this.email = email;
    this.papel = papel; // ADMIN | SINDICO | SUBSINDICO | CONDOMINO
    this.unidade_id = unidade_id;
    this.num_veiculos = num_veiculos ?? 1;
    this.created_at = created_at;
  }

  podeRealizarSorteio() {
    return ['ADMIN', 'SINDICO'].includes(this.papel);
  }

  ehSindicoOuSubsindico() {
    return ['SINDICO', 'SUBSINDICO'].includes(this.papel);
  }

  participaDoSorteio() {
    return this.num_veiculos >= 2 && !this.ehSindicoOuSubsindico() && this.papel !== 'ADMIN';
  }

  recebeGaragemPreDeterminada() {
    return this.num_veiculos === 1 && !this.ehSindicoOuSubsindico() && this.papel !== 'ADMIN';
  }
}

module.exports = Usuario;
