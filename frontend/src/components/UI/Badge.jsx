const variants = {
  DISPONIVEL: 'badge-green', EMPRESTADO: 'badge-yellow', MANUTENCAO: 'badge-red',
  PENDENTE: 'badge-yellow', APROVADA: 'badge-green', CANCELADA: 'badge-gray',
  ADMIN: 'badge-purple', SINDICO: 'badge-blue', SUBSINDICO: 'badge-blue', CONDOMINO: 'badge-gray',
  FIXA: 'badge-purple', PRE_DETERMINADA: 'badge-blue', SORTEIO: 'badge-green',
};

const labels = {
  DISPONIVEL: 'Disponível', EMPRESTADO: 'Emprestado', MANUTENCAO: 'Manutenção',
  PENDENTE: 'Pendente', APROVADA: 'Aprovada', CANCELADA: 'Cancelada',
  ADMIN: 'Admin', SINDICO: 'Síndico', SUBSINDICO: 'Subsíndico', CONDOMINO: 'Condômino',
  FIXA: 'Fixa', PRE_DETERMINADA: 'Pré-determinada', SORTEIO: 'Sorteio',
};

export default function Badge({ value }) {
  return (
    <span className={`badge ${variants[value] || 'badge-gray'}`}>
      {labels[value] || value}
    </span>
  );
}
