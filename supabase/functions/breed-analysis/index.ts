// Supabase Edge Function — breed-analysis
// Calls Anthropic Claude API server-side (ANTHROPIC_API_KEY stored as Supabase secret)
// Deploy: supabase functions deploy breed-analysis
// Set secret: supabase secrets set ANTHROPIC_API_KEY=sk-ant-...

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PetInfo {
  name: string;
  species: string;
  breed: string | null;
  size: string;
  personality_tags: string[];
  is_vaccinated: boolean;
}

interface BreedAnalysis {
  description: string;
  characteristics: string[];
  possibleColors: string[];
  estimatedSize: string;
}

serve(async (req: Request) => {
  // Handle CORS pre-flight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  try {
    const { pet1, pet2 } = (await req.json()) as { pet1: PetInfo; pet2: PetInfo };

    const apiKey = Deno.env.get('ANTHROPIC_API_KEY');
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'ANTHROPIC_API_KEY not set' }),
        { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    const prompt = `You are a veterinary genetics expert analyzing what offspring might look like from two pets.

Pet 1 — ${pet1.name}:
- Species: ${pet1.species}
- Breed: ${pet1.breed ?? 'Mixed/Unknown'}
- Size: ${pet1.size}
- Personality traits: ${pet1.personality_tags.join(', ') || 'none listed'}
- Vaccinated: ${pet1.is_vaccinated ? 'yes' : 'no'}

Pet 2 — ${pet2.name}:
- Species: ${pet2.species}
- Breed: ${pet2.breed ?? 'Mixed/Unknown'}
- Size: ${pet2.size}
- Personality traits: ${pet2.personality_tags.join(', ') || 'none listed'}
- Vaccinated: ${pet2.is_vaccinated ? 'yes' : 'no'}

Provide a fun, warm, and scientifically grounded analysis of what their offspring might look like. Be playful and engaging.

Respond ONLY with valid JSON in this exact format (no markdown, no extra text):
{
  "description": "2-3 engaging sentences describing the likely appearance and personality of the offspring",
  "characteristics": ["trait 1", "trait 2", "trait 3", "trait 4"],
  "possibleColors": ["color 1", "color 2", "color 3"],
  "estimatedSize": "brief size description (e.g. 'Medium — 12–18 kg')"
}`;

    const anthropicResponse = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 800,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!anthropicResponse.ok) {
      const errText = await anthropicResponse.text();
      throw new Error(`Anthropic API error: ${errText}`);
    }

    const anthropicData = await anthropicResponse.json();
    const rawText = anthropicData?.content?.[0]?.text ?? '{}';

    // Parse Claude's JSON response
    let analysis: BreedAnalysis;
    try {
      analysis = JSON.parse(rawText);
    } catch {
      // Fallback if Claude didn't return clean JSON
      analysis = {
        description: rawText.slice(0, 300),
        characteristics: [],
        possibleColors: [],
        estimatedSize: '',
      };
    }

    return new Response(JSON.stringify(analysis), {
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  }
});
