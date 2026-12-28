import { MATERIALS } from '../constants/config';

// Sample data used ONLY by the "load sample ecopoints" button, which writes it into Firestore.
// The app itself always reads ecopoints from the database.
// Coordinates are approximate: adjust them to the real location of each point.
export const SAMPLE_ECOPOINTS = [
  // --- ECOPONTOS (Prefeitura) ---
  {
    name: 'Ecoponto Aguanambi',
    address: 'Av. Aguanambi com R. José Euclídes - Fátima',
    latitude: -3.7465,
    longitude: -38.5218,
    type: 'Ecoponto',
    materials: ['Papel', 'Papelão', 'Plástico', 'Vidro', 'Metal', 'Óleo']
  },
  {
    name: 'Ecoponto Varjota',
    address: 'Rua Meruoca, s/n - Varjota',
    latitude: -3.7317,
    longitude: -38.4862,
    type: 'Ecoponto',
    materials: ['Papel', 'Plástico', 'Metal', 'Vidro', 'Óleo', 'Entulho']
  },
  {
    name: 'Ecoponto Sapiranga',
    address: 'Av. Edilson Brasil Soares, s/n - Sapiranga',
    latitude: -3.7981,
    longitude: -38.4682,
    type: 'Ecoponto',
    materials: ['Papel', 'Plástico', 'Metal', 'Vidro', 'Eletrônicos', 'Poda']
  },
  {
    name: 'Ecoponto Sapiranga II',
    address: 'Rua Mário Alencar - Sapiranga/Coité',
    latitude: -3.8052,
    longitude: -38.4715,
    type: 'Ecoponto',
    materials: ['Plástico', 'Vidro', 'Metal', 'Entulho']
  },
  {
    name: 'Ecoponto Centro',
    address: 'Av. Alberto Nepomuceno, s/n - Centro',
    latitude: -3.7225,
    longitude: -38.5238,
    type: 'Ecoponto',
    materials: ['Papelão', 'Papel', 'Plástico', 'Metal']
  },
  {
    name: 'Ecoponto Centro II',
    address: 'Rua Guilherme Rocha, s/n - Centro',
    latitude: -3.7258,
    longitude: -38.5312,
    type: 'Ecoponto',
    materials: ['Papelão', 'Plástico', 'Metal', 'Eletrônicos']
  },
  {
    name: 'Ecoponto Cocó',
    address: 'Av. Padre Antônio Tomás, s/n - Cocó',
    latitude: -3.7441,
    longitude: -38.4820,
    type: 'Ecoponto',
    materials: ['Papel', 'Plástico', 'Metal', 'Vidro', 'Óleo']
  },
  {
    name: 'Ecoponto Cidade 2000',
    address: 'Rua Giselda Cysne, s/n - Cidade 2000',
    latitude: -3.7405,
    longitude: -38.4665,
    type: 'Ecoponto',
    materials: ['Papel', 'Plástico', 'Metal', 'Vidro', 'Óleo']
  },
  {
    name: 'Ecoponto Praia do Futuro',
    address: 'R. Cel. José Aurélio Câmara, s/n - Vicente Pinzón',
    latitude: -3.7389,
    longitude: -38.4611,
    type: 'Ecoponto',
    materials: ['Plástico', 'Vidro', 'Metal', 'Papelão', 'Entulho']
  },
  {
    name: 'Ecoponto Verdes Mares',
    address: 'Rua Júlio Azevedo, s/n - Papicu',
    latitude: -3.7381,
    longitude: -38.4752,
    type: 'Ecoponto',
    materials: ['Papel', 'Plástico', 'Metal', 'Vidro', 'Volumosos']
  },

  // --- COOPERATIVAS E ASSOCIAÇÕES ---
  {
    name: 'SOCRELP - Sociedade Comunitária de Reciclagem',
    address: 'Rua Costa Matos, 8 A - Pirambu',
    latitude: -3.7174,
    longitude: -38.5441,
    type: 'Cooperativa',
    materials: ['Papelão', 'Plástico', 'Metal', 'Alumínio']
  },
  {
    name: 'Associação de Catadores do Jangurussu',
    address: 'Estrada do Itaperi - Jangurussu',
    latitude: -3.8329,
    longitude: -38.5204,
    type: 'Cooperativa',
    materials: ['Papelão', 'Plástico', 'Metal', 'Vidro', 'Eletrônicos']
  },
  {
    name: 'Associação Rosa Virgínia',
    address: 'Rua Sete, 20 - Novo Mondubim',
    latitude: -3.8015,
    longitude: -38.5632,
    type: 'Cooperativa',
    materials: ['Papelão', 'Plástico PET', 'Metal', 'Alumínio']
  },
  {
    name: 'Rede de Catadores do Estado do Ceará',
    address: 'Bairro João XXIII',
    latitude: -3.7632,
    longitude: -38.5714,
    type: 'Sede/Cooperativa',
    materials: ['Papel', 'Plástico', 'Metal', 'Eletrônicos']
  },
  {
    name: 'Ecoponto Jovita Feitosa',
    address: 'Rua General Bernardo Figueiredo, s/n - Amadeu Furtado',
    latitude: -3.7408,
    longitude: -38.5578,
    type: 'Ecoponto',
    materials: ['Papel', 'Papelão', 'Plástico', 'Vidro', 'Metal', 'Óleo']
  }
];
export const FILTERS = ['Todos', ...MATERIALS];
