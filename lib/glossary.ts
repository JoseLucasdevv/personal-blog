import type { Edition, Locale } from "./post";

const skill = "Conjunto de instruções e referências que um agente de IA pode reutilizar em tarefas parecidas.";
const skillEn = "Instructions and references an AI agent can reuse for similar tasks.";
const prompt = "Pedido ou instrução que você envia a um modelo de inteligência artificial.";
const token = "Pedaço de texto que a IA processa, como uma palavra, parte dela ou um sinal de pontuação.";

const common = {
  pt: {
    IA: "Inteligência artificial. Aqui, são os sistemas que recebem instruções e geram respostas, textos ou código.",
    CRM: "Customer Relationship Management. Sistema que organiza contatos, conversas e negociações com clientes.",
    ERP: "Enterprise Resource Planning. Sistema que reúne operações da empresa, como pedidos, estoque e finanças.",
    "CRM-ERP": "Reúne a gestão do relacionamento com clientes (Customer Relationship Management) e o planejamento dos recursos da empresa (Enterprise Resource Planning).",
    PDF: "Portable Document Format. Formato de arquivo que preserva a aparência de um documento em diferentes aparelhos.",
    HTML: "HyperText Markup Language. Linguagem que define a estrutura e o conteúdo de uma página da web.",
    DOM: "Document Object Model. Estrutura que o navegador monta para representar e atualizar os elementos de uma página.",
    API: "Application Programming Interface. Conjunto de regras que permite que um programa peça dados ou ações a outro.",
    RSS: "Really Simple Syndication. Formato que permite acompanhar novas publicações em um leitor de notícias.",
    ACL: "Association for Computational Linguistics, associação científica dedicada ao estudo computacional da linguagem.",
    EMNLP: "Empirical Methods in Natural Language Processing, conferência sobre processamento de linguagem humana por computadores.",
    app: "Abreviação de aplicativo, um programa que você usa no celular, no computador ou no navegador.",
    expert: "Alguém com conhecimento aprofundado e experiência em uma área.",
    "vibe coding": "Programar descrevendo o que se quer à IA e ajustando o resultado pelo que se vê, sem necessariamente revisar o código gerado.",
    bug: "Erro que faz um programa se comportar de um jeito diferente do esperado.",
    print: "Captura de tela. Uma imagem do que aparecia no aparelho naquele momento.",
    skill, skills: skill,
    prompt, prompts: prompt,
    token, tokens: token,
    agente: "Programa que usa IA para executar etapas de uma tarefa, como ler arquivos, alterar código e rodar testes.",
    agentes: "Programas que usam IA para executar tarefas em várias etapas, com acesso às ferramentas disponíveis.",
    repositório: "Lugar onde ficam os arquivos de um projeto e o histórico das mudanças.",
    servidor: "Programa que recebe pedidos do navegador, processa dados e devolve uma resposta.",
    "banco de dados": "Sistema que organiza, guarda e permite consultar os dados de uma aplicação.",
    especificação: "Descrição do que o sistema deve fazer, em quais condições e como conferir o resultado.",
    integrações: "Conexões que permitem que sistemas diferentes troquem dados ou executem tarefas juntos.",
    escopo: "O que ficou combinado que o projeto vai incluir e até onde vai o trabalho.",
    "regra de negócio": "Condição que o sistema precisa respeitar para seguir a forma como a organização trabalha.",
    "regras de negócio": "Condições que o sistema precisa respeitar para seguir a forma como a organização trabalha.",
  },
  en: {
    AI: "Artificial intelligence. Here, systems that generate text or code in response to instructions.",
    CRM: "Customer relationship management. Software for keeping track of contacts, conversations and sales.",
    ERP: "Enterprise resource planning. Software for managing orders, inventory and finances.",
    "CRM-ERP": "A system combining customer relationship management with enterprise resource planning.",
    PDF: "Portable Document Format. A file format that preserves a document’s layout across devices.",
    HTML: "HyperText Markup Language. The language that structures the contents of a web page.",
    DOM: "Document Object Model. The structure a browser uses to represent and update a web page.",
    API: "Application programming interface. A set of rules that lets programs communicate.",
    RSS: "Really Simple Syndication. A format for following publications in a feed reader.",
    ACL: "Association for Computational Linguistics, a scientific society studying language and computing.",
    EMNLP: "Empirical Methods in Natural Language Processing, a conference on computational approaches to human language.",
    "vibe coding": "Building software by prompting AI and judging the results without necessarily reviewing the generated code.",
    skill: skillEn, skills: skillEn,
    agent: "Software that uses AI and tools to perform a task in steps.",
    agents: "Programs that use AI and tools to perform tasks in steps.",
    prompt: "An instruction or request given to an AI model.",
    prompts: "Instructions or requests given to an AI model.",
    token: "A unit of text processed by a model, such as a word or part of one.",
    tokens: "Units of text processed by a model, such as words or parts of words.",
    spec: "A description of what the software should do and how to check the result.",
    repository: "A project’s files and the history of changes to them.",
  },
};

export type GlossaryEntry = NonNullable<Edition["glossary"]>[number];

export function createGlossary(locale: Locale, custom: GlossaryEntry[] = []) {
  const terms = new Map<string, GlossaryEntry>();
  for (const [term, definition] of Object.entries(common[locale])) {
    terms.set(term.toLowerCase(), { term, definition });
  }
  for (const entry of custom) {
    const term = entry.term.trim();
    if (term && entry.definition.trim()) terms.set(term.toLowerCase(), { ...entry, term });
  }
  // Match longer expressions before individual words, leaving URLs and email intact.
  const words = [...terms.keys()]
    .sort((a, b) => b.length - a.length)
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");
  const boundary = "[\\p{L}\\p{M}\\p{N}_]";
  const pattern = new RegExp(
    `(?:https?://|www\\.)\\S+|(?<![\\w.+-])[\\w.+-]+@[\\w.-]+|(?<!${boundary})(${words})(?!${boundary})`,
    "giu",
  );
  return (text: string) => {
    const parts: (string | GlossaryEntry)[] = [];
    let start = 0;
    for (const match of text.matchAll(pattern)) {
      const word = match[1];
      if (!word) continue;
      const entry = terms.get(word.toLowerCase());
      // In Portuguese “ia” is a verb, while “IA” is an acronym.
      if (!entry || (entry.term === entry.term.toUpperCase() && word !== entry.term)) continue;
      if (start < match.index) parts.push(text.slice(start, match.index));
      parts.push({ term: word, definition: entry.definition });
      start = match.index + word.length;
    }
    if (start < text.length) parts.push(text.slice(start));
    return parts;
  };
}
