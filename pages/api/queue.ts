import type { NextApiRequest, NextApiResponse } from 'next';
import { getQueueStatus, performQueueAction } from '../../lib/mock-db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    const status = await getQueueStatus();
    return res.status(200).json(status);
  }

  if (req.method === 'POST') {
    try {
      const result = await performQueueAction(req.body);
      return res.status(200).json(result);
    } catch (error: any) {
      return res.status(400).json({ error: error.message || 'Unable to update queue.' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
