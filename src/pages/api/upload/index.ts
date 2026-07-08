import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const body = req.body as HandleUploadBody;
  const APP_URL = process.env.NEXT_PUBLIC_BASE_URL!;
  try {
    const jsonResponse = await handleUpload({
      body,
      request: req,

      onBeforeGenerateToken: async (
        pathname: string,
        clientPayload: string | null,
        multipart: boolean, 
      ) => {
        let folder = 'ps_registrations';

        if (clientPayload) {
          try {
            const { ps_name, alloted_id } = JSON.parse(clientPayload);
            const clean_ps_name = ps_name || 'unknown-ps';
            const member_folder = alloted_id || 'unknown-member';
            folder = `ps_registrations/${clean_ps_name}/${member_folder}`;
          } catch (e) {
            console.error('Failed to parse clientPayload', e);
          }
        }
        return {
          addRandomSuffix: true,
          pathname: `${folder}/${pathname}`,
          allowedContentTypes: [
            'image/jpeg',
            'image/jpg',
            'image/png',
            'image/gif',
            'image/webp',
          ],
          callbackUrl: `${APP_URL}/api/upload/callback`,
        };
      },

      onUploadCompleted: async ({ blob, tokenPayload }) => {
        ////console.log('Blob upload completed:', blob.pathname);
      },
    });

    return res.status(200).json(jsonResponse);
  } catch (error) {
    return res.status(400).json({ error: (error as Error).message });
  }
}
