const API_BASE = '/b2api';

export const apiConfig = {
  baseUrl: API_BASE,
  pairId: 133,
  serial: 'a7307e89-fbeb-4b28-a8ce-55b7fb3c32aa',
};

export type CalcPayload = {
  inAmount: number | null;
  outAmount: number | null;
};

export async function calculatePairAmount(payload: CalcPayload) {
  const response = await fetch(`${API_BASE}/change/user/pair/calc`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      serial: apiConfig.serial,
    },
    body: JSON.stringify({
      pairId: apiConfig.pairId,
      ...payload,
    }),
  });

  if (!response.ok) {
    throw new Error(`AWX API request failed with status ${response.status}`);
  }

  return response.json();
}
