/* Every translatable field X has an optional Portuguese sibling XPt
   (rendered through data-pt). */
export interface CaseOutcome { n: string; nPt?: string; title: string; titlePt?: string; desc: string; descPt?: string; }
export interface CaseSection { h: string; hPt?: string; body: string; bodyPt?: string; }
export interface CaseDecision { title: string; titlePt?: string; body: string; bodyPt?: string; }

export interface Case {
  slug: string;
  legacyId: string;
  cat: string;
  catPt?: string;
  title: string;
  titlePt?: string;
  subtitle: string;
  subtitlePt?: string;
  img: string;
  imgW: number;
  imgH: number;
  year: string;
  yearPt?: string;
  role: string;
  rolePt?: string;
  company: string;
  duration: string;
  durationPt?: string;
  keywords: string[];
  keywordsPt?: string[];
  achievements: string[];
  achievementsPt?: string[];
  outcomes: CaseOutcome[];
  sections: CaseSection[];
  quote: string;
  quotePt?: string;
  /* One paragraph for search engines, not shown on the page: the company,
     my role, when, how, and the outcome. It goes into the case's JSON-LD
     description; the visible one-liner is the subtitle. */
  intro?: string;
  introPt?: string;
  /* The 30-second summary, shown on the case page and on the password gate. */
  problem: string;
  problemPt?: string;
  cut: string;
  cutPt?: string;
  shipped: string;
  shippedPt?: string;
  result: string;
  resultPt?: string;
  /* Big number + label on the Work index card. */
  cardNum: string;
  cardNumPt?: string;
  cardLabel: string;
  cardLabelPt?: string;
  /* Three decisions, shown under the summary. */
  decisions: CaseDecision[];
  /* Hidden cases are not built at all: no page, no sitemap entry, no
     index card, no home tile, no next-case link. Their old addresses redirect
     to the case list and their images go out empty
     (integrations/hidden-cases.mjs). Remove the flag to bring one back. */
  hidden?: boolean;
  /* Folder in public/ with the images only this case uses. */
  assetDir?: string;
}

export const CASES: Case[] = [
  {
    slug: 'policies-and-permissions',
    legacyId: 'case-anchorage',
    cat: 'Design · Anchorage Digital',
    title: 'Shared Policies',
    catPt: 'Design · Anchorage Digital',
    titlePt: 'Políticas partilhadas',
    subtitle: 'Adding one person to every vault used to take one client more than 40 separate operations. Now it takes one.',
    subtitlePt: 'Juntar uma pessoa a todos os cofres obrigava um cliente a mais de 40 operações separadas. Agora basta uma.',
    img: '/assets/images/case-anchorage.avif', imgW: 1600, imgH: 900,
    year: '2025', role: 'Senior Product Designer, Core Experience', company: 'Anchorage Digital', duration: 'Shipped November 2025',
    rolePt: 'Senior Product Designer, Core Experience', durationPt: 'Lançado em novembro de 2025',
    keywords: ['Permissions', 'Policy design', 'Enterprise admin', 'Information architecture', 'Crypto infrastructure'],
    keywordsPt: ['Permissões', 'Design de políticas', 'Administração empresarial', 'Arquitetura de informação', 'Infraestrutura cripto'],
    achievements: [],
    outcomes: [
      { n: '40+ → 1', title: 'Operations', titlePt: 'Operações', desc: 'to add one person to every vault, for a client with more than 40 vaults', descPt: 'para juntar uma pessoa a todos os cofres, num cliente com mais de 40 cofres' },
      { n: '2,500+', nPt: '2500+', title: 'Policies removed', titlePt: 'Políticas removidas', desc: 'by merging matching ones in the migration', descPt: 'ao juntar as que eram iguais na migração' },
      { n: '1,400+', nPt: '1400+', title: 'Client organisations', titlePt: 'Organizações clientes', desc: 'on shared policies', descPt: 'com políticas partilhadas' },
    ],
    sections: [],
    quote: '',
    intro: 'Shared Policies was one of my first projects as a product designer at Anchorage Digital, and it shipped in November 2025. Every vault kept its own approval rules, so one change in a client\'s team had to be repeated vault by vault. I did the discovery, proposed the roles and policies model, and designed the framework for building rules. One policy now covers as many vaults as the client chooses. For a client with more than 40 vaults, more than 40 operations became one.',
    introPt: 'As políticas partilhadas foram um dos meus primeiros projetos como product designer na Anchorage Digital, lançado em novembro de 2025. Cada cofre tinha as suas próprias regras de aprovação, por isso uma alteração na equipa de um cliente tinha de ser repetida cofre a cofre. Fiz o discovery, propus o modelo de papéis e políticas e desenhei a estrutura para construir regras. Uma política abrange agora os cofres que o cliente escolher. Num cliente com mais de 40 cofres, mais de 40 operações passaram a uma.',
    problem: "Every vault kept its own copy of the approval rules, so one change in a client's team had to be repeated vault by vault.",
    problemPt: 'Cada cofre tinha a sua própria cópia das regras de aprovação, por isso uma alteração na equipa de um cliente tinha de ser repetida cofre a cofre.',
    cut: 'Rules with conditions, such as where the money goes. They waited until the foundation was built, and became the follow-up project.',
    cutPt: 'Regras com condições, como o destino do dinheiro. Esperaram até a base estar construída e tornaram-se o projeto seguinte.',
    shipped: 'One policy that applies to as many vaults as the client chooses, built on a rule engine shared by Anchorage Digital and Porto.',
    shippedPt: 'Uma política que se aplica aos cofres que o cliente escolher, sobre um motor de regras partilhado pela Anchorage Digital e pela Porto.',
    result: 'For a client with more than 40 vaults, more than 40 operations became one. The migration has removed more than 2,500 policies.',
    resultPt: 'Num cliente com mais de 40 cofres, mais de 40 operações passaram a uma. A migração já removeu mais de 2500 políticas.',
    cardNum: '40+ → 1', cardLabel: 'operations to add one person',
    cardLabelPt: 'operações para juntar uma pessoa',
    decisions: [
      { title: 'Make the policy a template', titlePt: 'Fazer da política um modelo', body: 'A policy used to belong to a single vault. Now it holds the rules, the people and their permissions, and an admin picks the vaults it covers.', bodyPt: 'Uma política pertencia a um só cofre. Agora reúne as regras, as pessoas e as suas permissões, e um administrador escolhe os cofres que ela abrange.' },
      { title: 'Connect roles to policies', titlePt: 'Ligar os papéis às políticas', body: 'The role sets the baseline, and policies say what each operator can do in each vault. It meant restructuring the backend, and the engineers pushed back on that.', bodyPt: 'O papel define a base, e as políticas dizem o que cada operador pode fazer em cada cofre. Obrigou a reestruturar o backend, e os engenheiros resistiram a isso.' },
      { title: 'Write rules as sentences', titlePt: 'Escrever as regras como frases', body: 'Every rule names an operation and an outcome, with room for the conditions that came later. It reads as the same sentence on the web, on iOS and in the back office.', bodyPt: 'Cada regra indica uma operação e um resultado, com espaço para as condições que vieram depois. Lê-se como a mesma frase na web, no iOS e no back office.' },
    ],
  },
  {
    slug: 'redefining-webinar-customization',
    legacyId: 'case-webinar',
    cat: 'Design · StreamYard',
    title: 'Redefining webinar customisation',
    catPt: 'Design · StreamYard',
    titlePt: 'Redefinir a personalização de webinars',
    subtitle: 'Custom registration fields and branding for StreamYard On-Air webinars. Within four months, one in three webinars used them.',
    subtitlePt: 'Campos de registo e marca personalizados nos webinars On-Air da StreamYard. Em quatro meses, um em cada três webinars já os usava.',
    img: '/assets/images/case-namecheap.avif', imgW: 1600, imgH: 775,
    year: '2023', role: 'Senior / Staff Product Designer', company: 'StreamYard', duration: '4 months',
    rolePt: 'Senior / Staff Product Designer', durationPt: '4 meses',
    keywords: ['Webinar UX', 'Customisation', 'Design Systems', 'User Research', 'Figma'],
    keywordsPt: ['UX de webinars', 'Personalização', 'Design systems', 'Pesquisa com utilizadores', 'Figma'],
    achievements: [],
    outcomes: [
      { n: '32.9%', nPt: '32,9%', title: 'Adoption', titlePt: 'Adoção', desc: 'of webinars used custom fields, four months after release', descPt: 'dos webinars usaram campos personalizados, quatro meses após o lançamento' },
      { n: '6,000+', nPt: '6000+', title: 'Fields created', titlePt: 'Campos criados', desc: 'custom registration fields in four months', descPt: 'campos de registo personalizados em quatro meses' },
      { n: '3×', title: 'Weekly webinars', titlePt: 'Webinars semanais', desc: 'from about 200 to about 600 a week', descPt: 'de cerca de 200 para cerca de 600 por semana' },
    ],
    sections: [],
    quote: '',
    intro: 'In 2023 I spent four months at StreamYard as the product designer on webinar customisation. Hosts wanted their On-Air webinars to look like their own brand, and they wanted to ask attendees more than a name and an email. I designed the branding controls with small live previews and a settings page with five custom registration fields. Four months after launch, one in three webinars used custom fields, and weekly webinars had grown from about 200 to about 600.',
    introPt: 'Em 2023 passei quatro meses na StreamYard como product designer da personalização de webinars. Os organizadores queriam que os webinars On-Air tivessem a cara da marca deles, e queriam pedir aos participantes mais do que um nome e um email. Desenhei os controlos de marca com pequenas pré-visualizações em direto e uma página de definições com cinco campos de registo personalizados. Quatro meses depois do lançamento, um em cada três webinars usava campos personalizados, e os webinars semanais tinham passado de cerca de 200 para cerca de 600.',
    problem: "Hosts couldn't make their webinars look on-brand, and registration only collected a name and an email.",
    problemPt: 'Os organizadores não conseguiam pôr os webinars com a cara da marca, e o registo só recolhia um nome e um email.',
    cut: "A full page builder. It meant building a layout engine our timeline didn't have, so we shipped templates where one colour choice generates the whole palette.",
    cutPt: 'Um page builder completo. Obrigava a construir um motor de layouts que o nosso prazo não permitia, por isso lançámos templates em que uma só escolha de cor gera toda a paleta.',
    shipped: 'Branding with small live previews, then a full settings page with five custom registration fields.',
    shippedPt: 'Marca com pequenas pré-visualizações em direto e, depois, uma página de definições completa com cinco campos de registo personalizados.',
    result: '32.9% of webinars used custom fields within four months, and weekly webinars went from about 200 to about 600.',
    resultPt: '32,9% dos webinars usaram campos personalizados em quatro meses, e os webinars semanais passaram de cerca de 200 para cerca de 600.',
    cardNum: '3×', cardLabel: 'weekly webinars after launch',
    cardLabelPt: 'webinars semanais após o lançamento',
    decisions: [
      { title: 'Templates before a page builder', titlePt: 'Templates antes de um page builder', body: 'Full WYSIWYG would have meant building a website builder. Templates with a few properties (colour, font, logo) got value to hosts fast and freed engineering for registration fields.', bodyPt: 'Um WYSIWYG completo seria construir um website builder. Templates com poucas propriedades (cor, tipo de letra, logótipo) deram valor aos organizadores depressa e libertaram a engenharia para os campos de registo.' },
      { title: 'One colour, the whole palette', titlePt: 'Uma cor, a paleta toda', body: 'Picking one brand colour generates the full webinar palette, with rules that keep buttons and backgrounds accessible.', bodyPt: 'Escolher uma cor de marca gera a paleta completa do webinar, com regras que mantêm botões e fundos acessíveis.' },
      { title: 'From a modal to a settings page', titlePt: 'De um modal para uma página de definições', body: '78% of hosts used branding in the first three weeks. That data backed a full settings page with subpages, with room for what was next on the roadmap.', bodyPt: '78% dos organizadores usaram a marca nas primeiras três semanas. Esses dados sustentaram uma página de definições completa, com subpáginas e espaço para o que vinha a seguir no roadmap.' },
    ],
  },
  {
    slug: 'understanding-webinar-organizers',
    legacyId: 'case-research',
    hidden: true,
    assetDir: '/assets/images/cases/sy-research/',
    cat: 'Research Ops · StreamYard',
    title: 'Understanding webinar organisers',
    catPt: 'Research Ops · StreamYard',
    titlePt: 'Perceber quem organiza webinars',
    subtitle: "StreamYard's first major study of webinar organisers: interviews with 11 experienced organisers, concept tests, and a journey map the whole company used.",
    subtitlePt: 'O primeiro grande estudo da StreamYard sobre organizadores de webinars: entrevistas com 11 organizadores experientes, testes de conceito e um mapa de jornada que a empresa inteira usou.',
    img: '/assets/images/case-research.avif', imgW: 1522, imgH: 964,
    year: '2022', role: 'Staff Product Designer, research co-lead', company: 'StreamYard', duration: '3 months',
    rolePt: 'Staff Product Designer, co-responsável pela pesquisa', durationPt: '3 meses',
    keywords: ['Research Ops', 'Moderated Testing', 'Surveys', 'Segmentation', 'Insight Repository'],
    keywordsPt: ['Research Ops', 'Testes moderados', 'Inquéritos', 'Segmentação', 'Repositório de insights'],
    achievements: [],
    outcomes: [
      { n: '1st', nPt: '1.ª', title: 'Knowledge base', titlePt: 'Base de conhecimento', desc: 'of foundational webinar insights in the company', descPt: 'de insights fundamentais sobre webinars na empresa' },
      { n: '2', title: 'Teams briefed', titlePt: 'Equipas informadas', desc: 'Growth and Library, with cross-team data', descPt: 'Growth e Library, com dados entre equipas' },
      { n: '5', title: 'Insights in use', titlePt: 'Insights em uso', desc: 'feeding ongoing product work', descPt: 'a alimentar o trabalho de produto em curso' },
    ],
    sections: [],
    quote: '',
    intro: "In 2022 I co-led StreamYard's first major study of webinar organisers. Until then the roadmap was scored from sales calls and support tickets. Over three months we interviewed 11 experienced organisers who paid for competing tools, ran a concept test in each interview, and synthesised everything in Dovetail into a five-stage journey map. I presented it to the whole company. It became the first shared knowledge base on organisers, and the Growth team turned its insights into new tests.",
    introPt: 'Em 2022 co-liderei o primeiro grande estudo da StreamYard sobre organizadores de webinars. Até aí, o roadmap era pontuado com base em chamadas de vendas e tickets de suporte. Em três meses entrevistámos 11 organizadores experientes que pagavam por ferramentas concorrentes, fizemos um teste de conceito em cada entrevista e sintetizámos tudo no Dovetail num mapa de jornada de cinco fases. Apresentei-o à empresa inteira. Tornou-se a primeira base de conhecimento partilhada sobre organizadores, e a equipa de Growth transformou os insights em novos testes.',
    problem: 'A year after launch, the webinar roadmap was scored from sales calls and support tickets, with no long-term picture of the people organising webinars.',
    problemPt: 'Um ano após o lançamento, o roadmap de webinars era pontuado com base em chamadas de vendas e tickets de suporte, sem uma visão de longo prazo de quem organizava webinars.',
    cut: 'Our own users. We recruited experienced organisers who paid for competing tools, to hear what we were missing.',
    cutPt: 'Os nossos próprios utilizadores. Recrutámos organizadores experientes que pagavam por ferramentas concorrentes, para perceber o que nos escapava.',
    shipped: 'Interviews with a concept test in each one, synthesised in Dovetail into a five-stage journey map, presented to the whole company.',
    shippedPt: 'Entrevistas com um teste de conceito em cada uma, sintetizadas no Dovetail num mapa de jornada de cinco fases, apresentado à empresa inteira.',
    result: "The company's first shared knowledge base on webinar organisers. Two other teams were briefed, and the Growth team turned insights into new tests.",
    resultPt: 'A primeira base de conhecimento partilhada da empresa sobre organizadores de webinars. Duas outras equipas foram informadas, e a equipa de Growth transformou insights em novos testes.',
    cardNum: '1st', cardLabel: 'company-wide study of webinar organisers',
    cardNumPt: '1.º', cardLabelPt: 'estudo à escala da empresa sobre organizadores de webinars',
    decisions: [
      { title: 'Recruit outside our user base', titlePt: 'Recrutar fora da nossa base de utilizadores', body: 'A screener on User Interviews found 11 organisers from healthcare, education and corporate comms who were paying for similar tools.', bodyPt: 'Um questionário de seleção no User Interviews encontrou 11 organizadores da saúde, da educação e da comunicação empresarial que pagavam por ferramentas semelhantes.' },
      { title: 'A concept test in every interview', titlePt: 'Um teste de conceito em cada entrevista', body: 'Twenty minutes of each session went to a user scenario with a feature concept. The positive response gave us the confidence to build it.', bodyPt: 'Vinte minutos de cada sessão foram para um cenário de utilizador com um conceito de funcionalidade. A reação positiva deu-nos confiança para a construir.' },
      { title: 'A journey map, not a report', titlePt: 'Um mapa de jornada, não um relatório', body: 'Five stages, from planning to repurposing, built to grow over time and split by segment.', bodyPt: 'Cinco fases, do planeamento à reutilização, feito para crescer com o tempo e ser dividido por segmento.' },
    ],
  },
  {
    slug: 'leading-and-managing-a-design-system',
    legacyId: 'case-ds',
    cat: 'Design Leadership · StreamYard',
    title: 'Leading and managing a design system',
    catPt: 'Liderança de design · StreamYard',
    titlePt: 'Liderar e gerir um design system',
    subtitle: "Leading a design system across six StreamYard product teams to bring Figma and code back in line, until the company's sale halted the project.",
    subtitlePt: 'Liderar um design system em seis equipas de produto da StreamYard para voltar a alinhar o Figma e o código, até a venda da empresa parar o projeto.',
    img: '/assets/images/case-ds.avif', imgW: 1440, imgH: 900,
    year: '2022–2023', role: 'Lead designer and design system manager', company: 'StreamYard', duration: '10 months',
    rolePt: 'Lead designer e responsável pelo design system', durationPt: '10 meses',
    keywords: ['Design System', 'Component Library', 'Figma', 'Accessibility', 'Tokens', 'Engineering Collaboration'],
    keywordsPt: ['Design system', 'Biblioteca de componentes', 'Figma', 'Acessibilidade', 'Tokens', 'Colaboração com engenharia'],
    achievements: [],
    outcomes: [
      { n: '6', title: 'Teams', titlePt: 'Equipas', desc: 'united into one design system team and roadmap', descPt: 'unidas numa só equipa e roadmap de design system' },
      { n: '15+', title: 'Components', titlePt: 'Componentes', desc: 'designed and documented', descPt: 'desenhados e documentados' },
      { n: '3', title: 'Improvements', titlePt: 'Melhorias', desc: 'WCAG AA and design-to-code sync (partial), dark mode (upcoming)', descPt: 'WCAG AA e sincronização entre design e código (parcial), modo escuro (previsto)' },
    ],
    sections: [],
    quote: '',
    intro: "From 2022 to 2023 I led and managed StreamYard's design system across six product teams. Figma and code had drifted apart, and some components existed in five or more versions. With no new headcount, I set up a contribution model so designers from every team could propose components through fixed checkpoints. In ten months we shipped tokens, more than 15 fully specified components and one-setting light and dark theming, before the company's sale stopped the project.",
    introPt: 'De 2022 a 2023 liderei e geri o design system da StreamYard em seis equipas de produto. O Figma e o código tinham-se afastado, e alguns componentes existiam em cinco ou mais versões. Sem novas contratações, montei um modelo de contribuição para que designers de todas as equipas pudessem propor componentes através de checkpoints fixos. Em dez meses lançámos tokens, mais de 15 componentes totalmente especificados e temas claro e escuro com uma só definição, antes de a venda da empresa parar o projeto.',
    problem: 'Designs and code had drifted apart. Some components existed in five or more versions, and designers and engineers kept rebuilding them.',
    problemPt: 'Os designs e o código tinham-se afastado. Alguns componentes existiam em cinco ou mais versões, e designers e engenheiros estavam sempre a reconstruí-los.',
    cut: 'New headcount and a big-bang rebuild. A contribution model let designers from six teams propose components through fixed checkpoints.',
    cutPt: 'Contratações novas e uma reconstrução total de uma só vez. Um modelo de contribuição deixou designers de seis equipas propor componentes através de pontos de controlo fixos.',
    shipped: 'Tokens, 15+ fully specified components, a weekly sync, and theming that switches light and dark with one setting.',
    shippedPt: 'Tokens, mais de 15 componentes totalmente especificados, uma sync semanal e temas que alternam entre claro e escuro com uma só definição.',
    result: "Six teams on one roadmap, with partial WCAG AA and design-to-code sync before the company's sale stopped the project.",
    resultPt: 'Seis equipas num só roadmap, com WCAG AA e sincronização entre design e código parciais antes de a venda da empresa parar o projeto.',
    cardNum: '6', cardLabel: 'product teams on one design system',
    cardLabelPt: 'equipas de produto num só design system',
    decisions: [
      { title: 'A contribution model, not a central team', titlePt: 'Um modelo de contribuição, não uma equipa central', body: 'There was no budget to grow the team, so designers across six teams contributed through checkpoints from idea to adoption.', bodyPt: 'Não havia orçamento para aumentar a equipa, por isso designers de seis equipas contribuíram através de pontos de controlo, da ideia à adoção.' },
      { title: 'Progress everyone could see', titlePt: 'Progresso que todos viam', body: 'OKRs for designers and engineers, a weekly sync, and a quarter-at-a-glance view kept six teams moving together.', bodyPt: 'OKRs para designers e engenheiros, uma sync semanal e uma vista do trimestre num relance mantiveram seis equipas a avançar juntas.' },
      { title: 'Tokens first', titlePt: 'Primeiro os tokens', body: 'Scoped variables meant the whole theme could switch between light and dark with one setting.', bodyPt: 'Variáveis com âmbito definido permitiram mudar o tema inteiro entre claro e escuro com uma só definição.' },
    ],
  },
  {
    /* Not built: the old copy had invented numbers and a quote. Fields
       are blanked; refill with real data before un-hiding. */
    hidden: true,
    slug: 'reshaping-an-ai-training-platform',
    legacyId: 'case-talkdesk',
    cat: 'Design · Talkdesk',
    title: 'Reshaping an AI training platform',
    subtitle: "Redesigning the trainer interface for Talkdesk's AI platform.",
    catPt: 'Design · Talkdesk',
    titlePt: 'Redesenhar uma plataforma de treino de IA',
    subtitlePt: 'Redesenho da interface dos treinadores para a plataforma de IA da Talkdesk.',
    img: '/assets/images/case-webinar.avif', imgW: 1230, imgH: 1056,
    year: '2021', role: 'Senior Product Designer', company: 'Talkdesk', duration: '9 months',
    rolePt: 'Senior Product Designer', durationPt: '9 meses',
    keywords: ['AI/ML UX', 'Enterprise SaaS', 'Information Architecture', 'Complex Workflows', 'B2B'],
    keywordsPt: ['UX de IA/ML', 'SaaS empresarial', 'Arquitetura de informação', 'Fluxos complexos', 'B2B'],
    achievements: [],
    outcomes: [],
    sections: [],
    quote: '',
    problem: '', cut: '', shipped: '', result: '',
    cardNum: '', cardLabel: '',
    decisions: [],
  },
  {
    slug: 'designing-a-support-chat-experience',
    legacyId: 'case-namecheap',
    hidden: true,
    assetDir: '/assets/images/cases/namecheap/',
    cat: 'Design · Namecheap',
    title: 'Designing a support chat experience',
    catPt: 'Design · Namecheap',
    titlePt: 'Desenhar uma experiência de chat de suporte',
    subtitle: 'An in-house support chat and agent app for Namecheap, designed from scratch with its own design system. 97.4% positive feedback four months after launch.',
    subtitlePt: 'Um chat de suporte e uma app para agentes feitos de raiz para a Namecheap, com um design system próprio. 97,4% de feedback positivo quatro meses após o lançamento.',
    img: '/assets/images/case-talkdesk.avif', imgW: 778, imgH: 516,
    year: '2019–2020', role: 'Lead product designer', company: 'Namecheap', duration: '10 months',
    rolePt: 'Lead product designer', durationPt: '10 meses',
    keywords: ['Customer Support', 'Internal Tools', 'Chat UX', 'Engineering Platform', 'B2B2C'],
    keywordsPt: ['Suporte ao cliente', 'Ferramentas internas', 'UX de chat', 'Plataforma de engenharia', 'B2B2C'],
    achievements: [],
    outcomes: [
      { n: '28.9%', nPt: '28,9%', title: 'More chats', titlePt: 'Mais chats', desc: 'from 15k to 21k in four months', descPt: 'de 15k para 21k em quatro meses' },
      { n: '4,800+', nPt: '4800+', title: 'Chats rated', titlePt: 'Chats avaliados', desc: 'over 15% more than before launch', descPt: 'mais de 15% do que antes do lançamento' },
      { n: '97.4%', nPt: '97,4%', title: 'Positive', titlePt: 'Positivo', desc: 'feedback on the new chat experience', descPt: 'de feedback sobre a nova experiência de chat' },
    ],
    sections: [],
    quote: '',
    intro: "In 2019 and 2020 I was the lead product designer on Namecheap's in-house support chat. Agents were handling five or more chats across more than 20 browser tabs in a dated tool, and customers struggled to reach chat at all. Over ten months I designed a floating chat widget, a new agent app and a white-label design system for namecheap.com and ssls.com. Four months after launch, chats had grown 28.9% and 97.4% of feedback was positive.",
    introPt: 'Em 2019 e 2020 fui o lead product designer do chat de suporte interno da Namecheap. Os agentes geriam cinco ou mais chats em mais de 20 separadores do browser, numa ferramenta datada, e os clientes tinham dificuldade em chegar sequer ao chat. Em dez meses desenhei um widget de chat flutuante, uma nova app para agentes e um design system white-label para namecheap.com e ssls.com. Quatro meses depois do lançamento, os chats tinham crescido 28,9% e 97,4% do feedback era positivo.',
    problem: 'Support agents handled five or more chats across 20+ browser tabs in a dated tool, and customers struggled to reach chat without their account details.',
    problemPt: 'Os agentes de suporte geriam cinco ou mais chats em mais de 20 separadores do browser, numa ferramenta datada, e os clientes tinham dificuldade em chegar ao chat sem os dados da conta.',
    cut: 'The separate chat window. The chat became a floating widget that stays with you while you browse.',
    cutPt: 'A janela de chat separada. O chat passou a ser um widget flutuante que acompanha quem navega.',
    shipped: 'A themeable chat widget, an agent app, and a white-label design system for namecheap.com and ssls.com.',
    shippedPt: 'Um widget de chat com temas, uma app para agentes e um design system white-label para namecheap.com e ssls.com.',
    result: 'Chats grew 28.9% in four months (15k to 21k), and 97.4% of feedback was positive.',
    resultPt: 'Os chats cresceram 28,9% em quatro meses (de 15k para 21k), e 97,4% do feedback foi positivo.',
    cardNum: '97.4%', cardNumPt: '97,4%', cardLabel: 'positive feedback four months after launch',
    cardLabelPt: 'feedback positivo quatro meses após o lançamento',
    decisions: [
      { title: 'Start with the agents', titlePt: 'Começar pelos agentes', body: 'I went to the support HQ in Ukraine to shadow agents, supervisors and managers before designing anything.', bodyPt: 'Fui à sede do suporte, na Ucrânia, acompanhar agentes, supervisores e gestores antes de desenhar fosse o que fosse.' },
      { title: 'A widget, not a window', titlePt: 'Um widget, não uma janela', body: "The old tool opened a separate OS window. The new chat floats over the page, so customers don't lose their place.", bodyPt: 'A ferramenta antiga abria uma janela separada do sistema operativo. O novo chat flutua sobre a página, por isso os clientes não perdem o sítio onde estavam.' },
      { title: 'White-label from day one', titlePt: 'White-label desde o primeiro dia', body: 'Two themes from the start (namecheap.com and ssls.com), with status tokens and per-brand palettes.', bodyPt: 'Dois temas desde o início (namecheap.com e ssls.com), com tokens de estado e paletas por marca.' },
    ],
  },
];
