import type { NextApiRequest, NextApiResponse } from 'next';
import { getSlots } from '../../lib/mock-db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const slots = await getSlots();
  return res.status(200).json({ slots });
}
