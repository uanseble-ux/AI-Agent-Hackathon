import { NextApiRequest, NextApiResponse } from 'next';
import { getOptions } from '../../lib/mock-db';

type ChatRequest = { message: string };

function analyzeSymptoms(message: string) {
  const text = message.toLowerCase();
  // simple keyword-based heuristics
  const severeKeywords = ['chest pain', 'shortness of breath', 'bleeding', 'unconscious', 'severe', 'loss of consciousness', 'stroke', 'paralysis'];
  const urgentKeywords = ['high fever', 'fever', 'severe pain', 'vomit', 'unable to breathe', 'breathing'];
  const cardio = ['chest', 'heart', 'palpitations'];
  const neuro = ['headache', 'dizziness', 'numb', 'weak', 'seizure', 'stroke'];
  const ent = ['ear', 'nose', 'throat', 'sinus', 'sore throat'];
  const ortho = ['fracture', 'broken', 'sprain', 'back pain'];
  const gastro = ['stomach', 'abdominal', 'diarrhea', 'vomit', 'nausea'];

  const scoreKeywords = (arr: string[]) => arr.reduce((s, k) => s + (text.includes(k) ? 1 : 0), 0);

  const isSevere = scoreKeywords(severeKeywords) > 0;
  const isUrgent = isSevere || scoreKeywords(urgentKeywords) > 0;

  const groups = [
    { name: 'Cardiology', score: scoreKeywords(cardio) },
    { name: 'Neurology', score: scoreKeywords(neuro) },
    { name: 'ENT', score: scoreKeywords(ent) },
    { name: 'Orthopedics', score: scoreKeywords(ortho) },
    { name: 'Gastroenterology', score: scoreKeywords(gastro) }
  ];

  groups.sort((a, b) => b.score - a.score);
  const top = groups[0];

  return {
    severity: isSevere ? 'emergency' : (isUrgent ? 'urgent' : 'non-urgent'),
    suggestedDepartment: top.score > 0 ? top.name : 'General Medicine',
    summary: `Based on your description I assess this as ${isSevere ? 'an emergency' : (isUrgent ? 'urgent' : 'not urgent')}. Recommended department: ${top.score > 0 ? top.name : 'General Medicine'}.`
  };
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const body: ChatRequest = req.body;
  if (!body?.message) return res.status(400).json({ error: 'Missing message' });

  try {
    const analysis = analyzeSymptoms(body.message);
    // get local doctors/services to suggest a doctor from matching specialty
    const opts = await getOptions();
    const doctors = opts.doctors || [];
    const matched = doctors.filter((d: any) => d.specialty && analysis.suggestedDepartment.toLowerCase().includes(d.specialty.toLowerCase()));
    const suggestions = matched.length ? matched.slice(0, 3).map((d: any) => `${d.name} (${d.specialty})`) : doctors.slice(0, 3).map((d: any) => `${d.name} (${d.specialty})`);

    const text = `${analysis.summary}\n\nSuggested doctors:\n- ${suggestions.join('\n- ')}\n\nIf you believe this is an emergency, please seek immediate medical attention or call emergency services.`;

    return res.status(200).json({ text, severity: analysis.severity, department: analysis.suggestedDepartment, suggestions });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Internal error' });
  }
}
