const API_BASE = '/b2api';

export const apiConfig = {
  baseUrl: API_BASE,
  pairId: 133,
  serial: 'a7307e89-fbeb-4b28-a8ce-55b7fb3c32aa',
};

export type CalcDirection = 'forward' | 'reverse';

export type CalcPayload = {
  inAmount: number | null;
  outAmount: number | null;
};

export type CalcRequest = CalcPayload & {
  pairId: number;
};

export type CalcResponse = {
  inAmount: number;
  outAmount: number;
  isStraight: boolean;
  price: [string, string];
};

export function buildCalcPayload(
  direction: CalcDirection,
  primaryValue: string,
  secondaryValue: string,
): CalcRequest {
  return {
    pairId: apiConfig.pairId,
    inAmount: direction === 'forward' ? Number(primaryValue) : null,
    outAmount: direction === 'reverse' ? Number(secondaryValue) : null,
  };
}

export function buildCalcRequest(payload: CalcPayload): CalcRequest {
  return {
    pairId: apiConfig.pairId,
    ...payload,
  };
}

export async function calculatePairAmount(payload: CalcPayload): Promise<CalcResponse> {
  const response = await fetch(`${API_BASE}/change/user/pair/calc`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      serial: apiConfig.serial,
    },
    body: JSON.stringify(buildCalcRequest(payload)),
  });

  if (!response.ok) {
    throw new Error(`AWX API request failed with status ${response.status}`);
  }

  return response.json() as Promise<CalcResponse>;
}
