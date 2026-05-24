import type { NextApiRequest, NextApiResponse } from 'next';
import { registerWalkin, registerWalkinForUser } from '../../lib/mock-db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = req.body;
    const result = body.userId ? await registerWalkinForUser(body.userId, body) : await registerWalkin(body);
    return res.status(200).json(result);
  } catch (error: any) {
    return res.status(400).json({ error: error.message || 'Unable to register walk-in.' });
  }
}
