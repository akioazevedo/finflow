import type { Transaction, AiReviewItem, BillingConfig } from "./types";

export const months: string[] = [
  "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
  "Jul", "Ago", "Set", "Out", "Nov", "Dez",
];

export const MONTHS_FULL_PT: string[] = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

export const REFERENCE_YEAR = 2026;

export const txByMonth: Transaction[][] = [
  // Janeiro
  [
    ["Fatura janeiro", "Fechamento", 12057.25, "Fatura", "Titular"],
    ["La Miscela", "Alimentação", 540.0, "Presencial", "Titular"],
    ["Restaurante Kilograma", "Alimentação", 620.0, "Presencial", "Titular"],
    ["Pag*iFood", "Alimentação", 890.0, "Online", "Titular"],
    ["Confeitaria Matheus", "Alimentação", 450.0, "Presencial", "Adicional Auro"],
    ["Outback", "Alimentação", 700.0, "Presencial", "Titular"],
    ["Padaria do João", "Alimentação", 500.0, "Presencial", "Adicional Auro"],
    ["Sushi House", "Alimentação", 500.0, "Presencial", "Titular"],
    ["Supermercado Baklizi", "Mercado", 518.0, "Presencial", "Adicional Auro"],
    ["Carrefour Express", "Mercado", 582.0, "Presencial", "Titular"],
    ["Atacadão", "Mercado", 700.0, "Presencial", "Titular"],
    ["Uber Trip", "Transporte", 200.0, "Online", "Titular"],
    ["99 Motorista", "Transporte", 200.0, "Online", "Titular"],
    ["Posto Shell", "Transporte", 200.0, "Presencial", "Adicional Auro"],
    ["Conta Vivo", "Assinaturas", 157.9, "Online", "Titular"],
    ["Spotify", "Assinaturas", 92.1, "Online", "Titular"],
    ["Rede Médica Clínica", "Saúde", 400.0, "Presencial", "Titular"],
    ["Laboratório Fleury", "Saúde", 400.0, "Presencial", "Titular"],
    ["Farmácia Nissei", "Saúde", 400.0, "Presencial", "Adicional Auro"],
    ["Curso Udemy", "Outros", 60.0, "Online", "Titular"],
    ["Petz", "Outros", 450.0, "Presencial", "Titular"],
    ["Veterinário Amparo", "Outros", 400.0, "Presencial", "Adicional Auro"],
    ["Cinemark", "Lazer", 500.0, "Presencial", "Titular"],
    ["Amazon compras", "Lazer", 424.28, "Online", "Titular"],
    ["Sympla ingressos", "Lazer", 1000.0, "Online", "Titular"],
    ["Brasil Freeshop", "Compras", 52.97, "Exterior", "Titular"],
    ["Decolar 02/06", "Viagem", 1166.0, "Parcelado", "Titular"],
  ],
  // Fevereiro
  [
    ["Fatura fevereiro", "Fechamento", 6346.39, "Fatura", "Titular"],
    ["Aerdeliveryltda", "Alimentação", 41.76, "Online", "Titular"],
    ["Planalto São V do Sul", "Alimentação", 875.97, "Presencial", "Titular"],
    ["Bar da Laje", "Alimentação", 400.0, "Presencial", "Titular"],
    ["Supermercado Silva", "Mercado", 450.0, "Presencial", "Titular"],
    ["Drogasil", "Saúde", 200.0, "Presencial", "Titular"],
    ["Uber", "Transporte", 180.0, "Online", "Titular"],
    ["Netflix", "Assinaturas", 44.9, "Online", "Titular"],
    ["Conta Vivo", "Assinaturas", 157.9, "Online", "Titular"],
    ["Amazon", "Compras", 170.0, "Online", "Titular"],
    ["Ingressos Sympla", "Lazer", 246.39, "Online", "Titular"],
    ["Steam", "Lazer", 200.0, "Online", "Titular"],
    ["Cinemark", "Lazer", 200.0, "Presencial", "Titular"],
  ],
  // Março
  [
    ["Fatura março", "Fechamento", 10623.91, "Fatura", "Titular"],
    ["La Miscela", "Alimentação", 430.0, "Presencial", "Titular"],
    ["Pag*iFood", "Alimentação", 500.0, "Online", "Titular"],
    ["Outback", "Alimentação", 480.0, "Presencial", "Adicional Auro"],
    ["Bar e Cozinha", "Alimentação", 460.0, "Presencial", "Titular"],
    ["Sushi Norte", "Alimentação", 440.0, "Presencial", "Titular"],
    ["Padaria Central", "Alimentação", 420.0, "Presencial", "Adicional Auro"],
    ["Açaí da Praça", "Alimentação", 400.0, "Presencial", "Titular"],
    ["Burger King", "Alimentação", 470.0, "Presencial", "Titular"],
    ["Carrefour", "Mercado", 500.0, "Presencial", "Titular"],
    ["Atacadão", "Mercado", 500.0, "Presencial", "Adicional Auro"],
    ["Zona Sul", "Mercado", 500.0, "Presencial", "Titular"],
    ["Uber Trip", "Transporte", 280.0, "Online", "Titular"],
    ["Posto BR", "Transporte", 240.0, "Presencial", "Adicional Auro"],
    ["Netflix", "Assinaturas", 44.9, "Online", "Titular"],
    ["Uber One", "Assinaturas", 53.06, "Exterior", "Titular"],
    ["Conta Vivo", "Assinaturas", 157.9, "Online", "Titular"],
    ["Disney+", "Assinaturas", 24.14, "Online", "Titular"],
    ["Unimed coparticipação", "Saúde", 300.0, "Boleto", "Titular"],
    ["Farmácia Pague Menos", "Saúde", 250.0, "Presencial", "Titular"],
    ["Odonto Company", "Saúde", 250.0, "Presencial", "Adicional Auro"],
    ["Alura", "Outros", 50.0, "Online", "Titular"],
    ["Petz", "Outros", 350.0, "Presencial", "Titular"],
    ["Banho e Tosa PetLove", "Outros", 350.0, "Presencial", "Adicional Auro"],
    ["Decolar 01/06", "Viagem", 54.28, "Parcelado", "Titular"],
    ["Show ao vivo", "Lazer", 1000.0, "Online", "Titular"],
    ["Shopping Iguatemi", "Lazer", 1000.0, "Presencial", "Titular"],
    ["E-commerce moda", "Lazer", 1119.63, "Online", "Titular"],
  ],
  // Abril
  [
    ["PAGTO FATURA MASTER", "Cartão", 10289.0, "Boleto"],
    ["TRIBUNAL DE JUSTICA", "Impostos", 2566.67, "PIX"],
    ["CLINICA ALINHAR", "Saúde", 550.0, "PIX"],
    ["CERTO ODONTOLOGIA", "Saúde", 280.0, "PIX"],
    ["RGE SUL", "Contas da casa", 335.96, "Boleto"],
  ],
  // Maio
  [
    ["PAGTO FATURA MASTER", "Cartão", 8400.0, "Boleto"],
    ["RGE SUL", "Contas da casa", 340.0, "Boleto"],
    ["iFood", "Alimentação", 210.0, "PIX"],
    ["Farmácia São João", "Saúde", 190.0, "PIX"],
    ["Spotify", "Assinaturas", 21.9, "Cartao"],
  ],
  // Junho
  [
    ["PAGTO FATURA MASTER", "Cartão", 8600.0, "Boleto"],
    ["RGE SUL", "Contas da casa", 360.0, "Boleto"],
    ["iFood", "Alimentação", 240.0, "PIX"],
    ["Mercado 82", "Mercado", 210.0, "PIX"],
    ["Netflix", "Assinaturas", 39.9, "Cartao"],
  ],
  // Julho
  [
    ["PAGTO FATURA MASTER", "Cartão", 9000.0, "Boleto"],
    ["RGE SUL", "Contas da casa", 370.0, "Boleto"],
    ["iFood", "Alimentação", 230.0, "PIX"],
    ["Uber", "Transporte", 48.0, "Cartao"],
    ["Curso online", "Educação", 180.0, "PIX"],
  ],
  // Agosto
  [
    ["PAGTO FATURA MASTER", "Cartão", 8800.0, "Boleto"],
    ["RGE SUL", "Contas da casa", 360.0, "Boleto"],
    ["Mercado local", "Mercado", 230.0, "PIX"],
    ["Plano de saúde", "Saúde", 560.0, "Boleto"],
    ["Pet shop", "Pets", 130.0, "PIX"],
  ],
  // Setembro
  [
    ["PAGTO FATURA MASTER", "Cartão", 9100.0, "Boleto"],
    ["RGE SUL", "Contas da casa", 355.0, "Boleto"],
    ["iFood", "Alimentação", 220.0, "PIX"],
    ["Uber", "Transporte", 46.0, "Cartao"],
    ["Curso online", "Educação", 180.0, "PIX"],
  ],
  // Outubro
  [
    ["PAGTO FATURA MASTER", "Cartão", 9400.0, "Boleto"],
    ["RGE SUL", "Contas da casa", 380.0, "Boleto"],
    ["Mercado local", "Mercado", 240.0, "PIX"],
    ["Farmácia", "Saúde", 190.0, "PIX"],
    ["Pet shop", "Pets", 130.0, "PIX"],
  ],
  // Novembro
  [
    ["PAGTO FATURA MASTER", "Cartão", 9700.0, "Boleto"],
    ["RGE SUL", "Contas da casa", 390.0, "Boleto"],
    ["iFood", "Alimentação", 260.0, "PIX"],
    ["Uber", "Transporte", 50.0, "Cartao"],
    ["Curso online", "Educação", 220.0, "PIX"],
  ],
  // Dezembro
  [
    ["PAGTO FATURA MASTER", "Cartão", 9950.0, "Boleto"],
    ["RGE SUL", "Contas da casa", 420.0, "Boleto"],
    ["Mercado local", "Mercado", 280.0, "PIX"],
    ["Plano de saúde", "Saúde", 620.0, "Boleto"],
    ["Pet shop", "Pets", 150.0, "PIX"],
  ],
];

export const installmentsByMonth: number[] = [
  23031.04, 19363.31, 21888.02, 21000, 20300, 19600,
  18800, 18200, 17600, 17000, 16500, 16000,
];

export const annualInstallments: Record<string, number> = {
  Jul: 18800,
  Ago: 18200,
  Set: 17600,
  Out: 17000,
  Nov: 16500,
  Dez: 16000,
};

export const installmentsDetails: [string, string, number][] = [
  ["Joalheria e Ótica V", "01/10", 1120.0],
  ["Hoteis.com", "03/06", 46.52],
  ["Azul Linhas Aéreas", "04/05", 166.0],
  ["Gol Linhas Aéreas", "02/06", 55.41],
];

export const billingConfig: BillingConfig = {
  dueDay: 5,
  closingDay: 2,
  listNote:
    "Nesta simulação, cada lançamento do cartão entra na lista: a soma das compras bate com o valor de fechamento (Jan–Mar). Pagamentos de fatura continuam fora desta lista de gastos.",
};

export const categoryColors: Record<string, string> = {
  "Alimentação": "#ff8a65",
  "Mercado": "#4fc3f7",
  "Transporte": "#ffd54f",
  "Assinaturas": "#ba68c8",
  "Saúde": "#66bb6a",
  "Compras": "#f06292",
  "Viagem": "#64b5f6",
  "Lazer": "#ffb74d",
  "Parcelados": "#9575cd",
  "Outros": "#90a4ae",
};

export const aiReviewByMonth: AiReviewItem[][] = [
  [
    { merchant: "La Miscela", amount: 27, options: "Alimentação ou Café", confidence: 63 },
    { merchant: "Brasil Freeshop", amount: 52.97, options: "Lazer ou Compras", confidence: 58 },
  ],
  [
    { merchant: "Aerdeliveryltda", amount: 41.76, options: "Alimentação ou Entrega", confidence: 55 },
    { merchant: "Planalto São V do Sul", amount: 875.97, options: "Viagem ou Transporte", confidence: 52 },
  ],
  [
    { merchant: "Marcelaalejandra", amount: 30.12, options: "Alimentação ou Mercado", confidence: 57 },
    { merchant: "Canbroa", amount: 46.50, options: "Lazer ou Alimentação", confidence: 61 },
  ],
];

export const META_PRESETS = [6000, 8000, 10000, 12000, 15000, 20000];
export const DEFAULT_CARD_SPENDING_GOAL = 12000;
export const CREDIT_LIMIT = 50000;
export const SCORE_BASE_STRESS = 6;

export const SITUATION_STEPS: Record<number, { label: string; pillClass: string; scoreLine: string }> = {
  1: { label: "Confortável", pillClass: "sit-1", scoreLine: "Muito bom" },
  2: { label: "Estável", pillClass: "sit-2", scoreLine: "Adequado" },
  3: { label: "Moderado", pillClass: "sit-3", scoreLine: "Fique atento" },
  4: { label: "Elevado", pillClass: "sit-4", scoreLine: "Revise o gasto" },
  5: { label: "Crítico", pillClass: "sit-5", scoreLine: "Aja agora" },
};
