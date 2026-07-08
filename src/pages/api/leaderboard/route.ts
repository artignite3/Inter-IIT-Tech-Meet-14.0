
import type { NextApiRequest, NextApiResponse } from 'next';

type Edition = {
  value: string;
  spreadsheetId: string;
  options: { value: string; range: string }[];
};

const editions: Edition[] = [
  {
    value: "14.0",
    spreadsheetId: "1A3A2wRjDbAM-kr9mzs14Ptv9o-_pmMZDYojQcDCH_rA",
    options: [
      { value: "Overall", range: "A2:C" },
      { value: "Ebullient Securities", range: "B4:N" },
      { value: "Arista Networks", range: "B4:O" },
      { value: "Pathway", range: "B4:M" },
      { value: "LAT Aerospace", range: "B3:J" },
      { value: "Eternal", range: "B3:M" },
      { value: "Adobe", range: "B3:L" },
      { value: "ISRO_Geospatial", range: "B4:P" },
      { value: "ISRO_VLSI", range: "B3:K" },
      { value: "Observe.AI", range: "B4:O" },
      { value: "QTrino Labs", range: "B3:M" },
      { value: "Drona Aviation", range: "B3:K" },
      { value: "Game Connect (GDAI)", range: "B3:L" },
      { value: "GenuityIO", range: "B3:I" },
      { value: "Jilo Health", range: "B3:K" },
      { value: "STEMvibe", range: "B3:H" },
      { value: "SAC", range: "B4:O" },
      { value: "EC", range: "B4:O" },
    ],
  },
  {
    value: "13.0",
    spreadsheetId: "1KhkcnFMh-dMI1B_IoI86gYr0k_uwtvAh3CRe8X0_SRc",
    options: [
      { value: "Overall", range: "B2:S" },
      { value: "ideaForge", range: "A2:O" },
      { value: "Untrade", range: "A2:M" },
      { value: "Pathway", range: "A2:K" },
      { value: "ISRO", range: "A2:O" },
      { value: "Dream11", range: "A2:H" },
      { value: "Bharatforge", range: "A2:J" },
      { value: "Adobe", range: "A3:H" },
      { value: "FedEx", range: "A2:I" },
      { value: "Insolation Energy", range: "A2:O" },
      { value: "Albatross Energetics", range: "A2:J" },
      { value: "IGDC", range: "A2:I" },
      { value: "Tessalate, CMI", range: "A2:H" },
      { value: "HBCSE, TIFR", range: "A2:N" },
      { value: "Rigbetel Labs", range: "A2:E" },
      { value: "SAC", range: "A3:Q" },
      { value: "EC", range: "A3:N" },
    ],
  },
  {
    value: "12.0",
    spreadsheetId: "1Q5joT18EgwfYkTRgF-ilyhf75djrZ2u0ZIRbojVFx3E",
    options: [
      { value: "Overall", range: "A2:R" },
      { value: "Trumio", range: "A2:J" },
      { value: "DevRev", range: "A2:G" },
      { value: "JLR", range: "A2:N" },
      { value: "WorldQuant", range: "A2:H" },
      { value: "Adobe", range: "A2:H" },
      { value: "Aptos", range: "A2:M" },
      { value: "Mphasis", range: "A2:H" },
      { value: "Zelta", range: "A2:M" },
      { value: "Solinas", range: "A2:N" },
      { value: "PanchayatiRaj", range: "A2:L" },
      { value: "CERT-in", range: "A2:H" },
      { value: "IGDC", range: "A2:J" },
      { value: "SAC", range: "A3:R" },
      { value: "EC", range: "A3:O" },
      { value: "Math", range: "A2:I" },
    ],
  },
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { edition, selected } = req.query;

    // Validation
    if (!edition || !selected || typeof edition !== 'string' || typeof selected !== 'string') {
      return res.status(400).json({ error: 'Missing or invalid parameters' });
    }

    // Find the edition
    const editionData = editions.find((e) => e.value === edition);
    if (!editionData) {
      return res.status(400).json({ error: 'Invalid edition' });
    }

    // Find the option
    const option = editionData.options.find((opt) => opt.value === selected);
    if (!option) {
      return res.status(400).json({ error: 'Invalid selection' });
    }

    const apiKey = process.env.GOOGLE_SHEETS_API_KEY;
    if (!apiKey) {
      console.error('GOOGLE_SHEETS_API_KEY not found in environment variables');
      return res.status(500).json({ error: 'API configuration error' });
    }

    // Fetch from Google Sheets
    const range = encodeURIComponent(`${selected}!${option.range}`);
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${editionData.spreadsheetId}/values/${range}?key=${apiKey}`;

    const response = await fetch(url);
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Google Sheets API error:', errorText);
      throw new Error('Failed to fetch data from Google Sheets');
    }

    const data = await response.json();

    // Process the data
    const filteredData = data.values
      ?.filter((row: string[]) => row.length >= 3)
      .map((row: string[]) => ({
        name: row[0],
        value: row[row.length - 1],
      })) || [];

    return res.status(200).json({ data: filteredData });
  } catch (error) {
    console.error('Error fetching leaderboard data:', error);
    return res.status(500).json({ 
      error: 'Failed to fetch leaderboard data',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}