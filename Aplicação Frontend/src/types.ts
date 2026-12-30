// Contratos TypeScript compartilhados entre os componentes da interface e as respostas da API.

export interface StatusMensagem {
  texto: string;
  cor: string;
}

export interface RegistroLeituraSessao {
  tag: string;
  evento: string;
  data_hora: string;
}

export interface PropriedadeResumo {
  id: number;
  nome: string;
  codigo_sisbov: string;
  municipio: string | null;
  uf: string | null;
}

export interface PropriedadeDetalhe {
  nome: string;
  codigo_sisbov: string;
  municipio: string | null;
  uf: string | null;
}

export interface AnimalRow {
  id: number;
  tag_rfid: string | null;
  brinco_sisbov: string;
  nome: string | null;
  sexo: "M" | "F";
  raca: string;
  pelagem: string | null;
  data_nascimento: string;
  categoria: string | null;
  propriedade_origem_id: number;
  status: string;
  observacoes: string | null;
}

export interface AnimalListagemRow {
  id: number;
  tag_rfid: string | null;
  brinco_sisbov: string;
  nome: string | null;
  sexo: "M" | "F";
  raca: string;
  pelagem: string | null;
  data_nascimento: string;
  categoria: string | null;
  propriedade: string;
  codigo_sisbov: string;
  status: string;
}

export type AnimalDetalhesResposta =
  | { encontrado: false; tag: string }
  | {
      encontrado: true;
      animal: AnimalRow;
      idade: string;
      propriedade: PropriedadeDetalhe | null;
    };

export interface EstadoSnapshot {
  scanning: boolean;
  aguardandoTagCadastro: boolean;
  mqttStatus: StatusMensagem;
  scanStatus: StatusMensagem;
  cadastroStatus: StatusMensagem;
  ultimaTagLeitura: string;
  ultimoAnimalInfo: AnimalDetalhesResposta | null;
  historicoSessao: RegistroLeituraSessao[];
}