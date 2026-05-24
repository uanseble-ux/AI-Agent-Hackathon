import type { NextApiRequest, NextApiResponse } from 'next';
import { getUserAppointments } from '../../lib/mock-db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { userId } = req.query;
  if (!userId || typeof userId !== 'string') {
    return res.status(400).json({ error: 'User ID is required.' });
  }

  try {
    const appointments = await getUserAppointments(userId);
    return res.status(200).json({ appointments });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Unable to load appointments.' });
  }
}
