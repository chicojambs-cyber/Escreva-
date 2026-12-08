import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: AI Pedagogical Intervention Generator (Gemini)
  app.post('/api/ai/generate-activity', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(400).json({ 
          error: 'GEMINI_API_KEY não configurada nas variáveis de ambiente.' 
        });
      }

      const { studentName, grade, axisName, currentLevel, targetLevel, theme, specificBlock, difficulty, exerciseCount } = req.body;

      const targetDifficulty = difficulty || 'Intermediário';
      const targetExerciseCount = Number(exerciseCount) || 5;

      const ai = new GoogleGenAI({ 
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
      const prompt = `
Você é um especialista em psicogênese da língua escrita (Emília Ferreiro) e alinhamento à BNCC para Ensino Fundamental 1.
Crie uma pílula de intervenção textual de 1 folha A4 para o aluno:
- Nome do aluno: ${studentName || 'Aluno'}
- Ano escolar: ${grade || '4º ano'}
- Eixo de competência: ${axisName || 'Sintaxe e Frase'}
- Nível de Dificuldade Escolhido: ${targetDifficulty}
- Quantidade exata de exercícios/questões: ${targetExerciseCount} exercícios numerados
- Nível Atual: ${currentLevel || 'Palavras Soltas'}
- Nível Alvo: ${targetLevel || 'Frases Completas'}
- Tema de interesse: ${theme || 'Animais e Natureza'}
- Dificuldade / Bloqueio específico: ${specificBlock || 'Escreve apenas substantivos isolados'}

REQUISITO CRÍTICO DE EXERCÍCIOS:
A propriedade "studentTask" DEVE conter exatamente ${targetExerciseCount} exercícios numerados de 1 a ${targetExerciseCount} com enunciados claros e práticos para o aluno resolver no papel.

Forneça uma resposta estritamente em formato JSON com as seguintes chaves:
{
  "title": "Título pedagógico e atrativo da atividade",
  "difficulty": "${targetDifficulty}",
  "description": "Breve justificativa pedagógica de 2 linhas",
  "teacherInstructions": "Instruções passo a passo para a professora aplicar em sala sem internet",
  "studentTask": "Texto contendo exatamente ${targetExerciseCount} exercícios numerados de 1 a ${targetExerciseCount}",
  "targetLevel": "O que o aluno deve alcançar com esta pílula",
  "criteria": [
    { "id": "c1", "question": "Pergunta 1 da checklist de avaliação do professor", "isCritical": true },
    { "id": "c2", "question": "Pergunta 2 da checklist de avaliação", "isCritical": false },
    { "id": "c3", "question": "Pergunta 3 da checklist de avaliação", "isCritical": false }
  ]
}
Sua resposta DEVE conter apenas o JSON limpo sem marcação markdown e sem textos adicionais.
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const responseText = response.text || '';
      // Clean JSON if needed
      const cleanJsonStr = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsedData = JSON.parse(cleanJsonStr);

      return res.json({ success: true, activity: parsedData });
    } catch (err: any) {
      console.error('Erro na rota Gemini:', err);
      return res.status(500).json({ error: err.message || 'Erro ao gerar atividade com IA' });
    }
  });

  // API Route: Text Production Theme Generator (Gemini)
  app.post('/api/ai/generate-text-theme', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      const { grade, className, genre, skills, themeTitle, customInstructions, lineCount } = req.body;

      if (!apiKey) {
        // Generates a high quality fallback theme if key is missing
        const fallbackTheme = {
          title: themeTitle || 'Uma Aventura Inesperada no Espaço',
          genre: genre || 'Narrativo',
          grade: grade || '3º ano',
          skills: skills && skills.length > 0 ? skills : ['EF35LP07 - Organização em Parágrafos', 'EF15LP05 - Planejamento Textual'],
          contextText: `A professora encontrou uma caixa misteriosa escondida atrás da lousa da sala de aula. Ao abri-la com cuidado, uma luz azul brilhante iluminou todo o recinto e revelou um mapa espacial secreto com o nome da sua turma!`,
          triggerQuestions: [
            'O que continha dentro da caixa espacial misteriosa?',
            'Qual foi a primeira reação dos alunos e do professor ao verem o mapa?',
            'Como vocês resolveram o grande mistério espacial no final?'
          ],
          writingGuidingPoints: [
            'Dê um título muito criativo e chamativo para o seu texto.',
            'Lembre-se de organizar em parágrafos: Começo (apresentação), Meio (o desafio) e Fim (a solução).',
            'Use pontuação adequada (ponto final, travessão nas falas e vírgulas).'
          ],
          checklistItems: [
            'Criei um título antes de começar a escrever',
            'Organizei minha história em pelo menos 3 parágrafos',
            'Iniciei as frases com letra maiúscula',
            'Revisei a ortografia antes de entregar para a professora'
          ],
          lineCount: lineCount || 20
        };
        return res.json({ success: true, themeData: fallbackTheme, fallback: true });
      }

      const ai = new GoogleGenAI({ 
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
      const prompt = `
Você é um consultor pedagógico sênior especialista em Ensino Fundamental 1 (BNCC) e produção textual.
Gere uma Proposta Completa de Produção de Texto (Tema de Redação) para impressão em folha A4.

Parâmetros solicitados pelo professor:
- Ano Escolar: ${grade || '3º ao 5º ano'}
- Turma/Grupo: ${className || 'Geral'}
- Gênero Textual: ${genre || 'Narrativo'}
- Habilidades BNCC a trabalhar: ${Array.isArray(skills) ? skills.join(', ') : skills || 'Organização de Parágrafos e Coesão'}
- Tema Específico do Professor: ${themeTitle || 'Uma Viagem Inesquecível'}
- Instruções adicionais: ${customInstructions || 'Foco em criatividade e estrutura textual clara.'}
- Número de linhas da folha pautada: ${lineCount || 20}

Forneça a resposta estritamente em formato JSON com a seguinte estrutura:
{
  "title": "Título chamativo do tema para a folha do aluno",
  "genre": "Gênero do texto (ex: Narrativo, Carta, Notícia, etc.)",
  "grade": "Ano a que se destina",
  "skills": ["Habilidade 1 com código BNCC", "Habilidade 2"],
  "contextText": "Texto motivador/estímulo instigante de 3 a 5 linhas para o aluno ler antes de escrever",
  "triggerQuestions": [
    "Pergunta disparadora de ideias 1?",
    "Pergunta disparadora de ideias 2?",
    "Pergunta disparadora de ideias 3?"
  ],
  "writingGuidingPoints": [
    "Dica de estrutura 1 (ex: Lembre-se de colocar um título)",
    "Dica de estrutura 2 (ex: Use parágrafos e pontuação)",
    "Dica de estrutura 3"
  ],
  "checklistItems": [
    "Item da caixa de autoavaliação do aluno 1",
    "Item da caixa de autoavaliação do aluno 2",
    "Item da caixa de autoavaliação do aluno 3",
    "Item da caixa de autoavaliação do aluno 4"
  ],
  "lineCount": ${lineCount || 20}
}

Responda APENAS o JSON limpo, sem marcações de código markdown e sem conversas adicionais.
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const responseText = response.text || '';
      const cleanJsonStr = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsedData = JSON.parse(cleanJsonStr);

      return res.json({ success: true, themeData: parsedData });
    } catch (err: any) {
      console.error('Erro na geração de tema:', err);
      // Fallback em caso de erro na API
      return res.json({ 
        success: true, 
        themeData: {
          title: req.body.themeTitle || 'Proposta de Produção de Texto',
          genre: req.body.genre || 'Narrativo',
          grade: req.body.grade || '3º ano',
          skills: req.body.skills || ['EF35LP07 - Produção Textual'],
          contextText: 'O professor selecionou este tema especial para trabalhar sua criatividade e escrita organizada.',
          triggerQuestions: ['O que aconteceu na história?', 'Quem são os personagens?', 'Como terminou?'],
          writingGuidingPoints: ['Organize seu texto em parágrafos.', 'Inicie com letra maiúscula.', 'Revise o texto ao final.'],
          checklistItems: ['Escrevi o título', 'Organizei em parágrafos', 'Usei pontuação', 'Fiz a revisão'],
          lineCount: req.body.lineCount || 20
        },
        fallback: true
      });
    }
  });

  // Endpoints dedicados para Download de Materiais de Propaganda (ZIP, RAR e JPEGs)
  app.get('/api/download/pacote-zip', (req, res) => {
    const filePath = path.join(process.cwd(), 'public', 'downloads', 'material_propaganda_escreva_mais.zip');
    res.setHeader('Content-Type', 'application/zip');
    res.download(filePath, 'material_propaganda_escreva_mais.zip', (err) => {
      if (err && !res.headersSent) {
        res.status(404).send('Arquivo ZIP não encontrado.');
      }
    });
  });

  app.get('/api/download/pacote-rar', (req, res) => {
    const filePath = path.join(process.cwd(), 'public', 'downloads', 'material_propaganda_escreva_mais.rar');
    res.setHeader('Content-Type', 'application/x-rar-compressed');
    res.download(filePath, 'material_propaganda_escreva_mais.rar', (err) => {
      if (err && !res.headersSent) {
        res.status(404).send('Arquivo RAR não encontrado.');
      }
    });
  });

  app.get('/api/download/story/:fileName', (req, res) => {
    const fileName = path.basename(req.params.fileName);
    const filePath = path.join(process.cwd(), 'public', 'material_propaganda', 'instagram_stories_reels', fileName);
    res.download(filePath, fileName, (err) => {
      if (err && !res.headersSent) {
        res.status(404).send('Arquivo de imagem não encontrado.');
      }
    });
  });

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', app: 'Escreva+' });
  });

  // Vite middleware in dev, static files in prod
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Escreva+ Server running on http://0.0.0.0:${PORT}`);
  });

  const handleShutdown = () => {
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGTERM', handleShutdown);
  process.on('SIGINT', handleShutdown);
}

startServer();
