/**
 * Earnings maths. Pure functions, no DOM — easy to test and reuse.
 * All money in pounds per week.
 */

export interface CalcInputs {
  hours: number; // hours online per week
  gross: number; // gross fares per week (what passengers paid, before the operator's cut)
  commissionPct: number; // operator service fee/commission, %
  rental: number; // weekly rental or finance
  insurance: number; // weekly insurance (if not in rental)
  energy: number; // fuel or charging per week
  ccDays: number; // Congestion Charge days per week
  ccRate: number; // £ per day
  ulezDays: number; // ULEZ days (non-compliant cars only)
  ulezRate: number; // £ per day
  parkingPcns: number; // parking and PCNs per week
  phoneOther: number; // phone, cleaning, other costs per week
  miles: number; // miles driven per week (online + to/from)
  taxPct: number; // % of profit to set aside
}

export interface CalcResult {
  commission: number;
  afterCommission: number;
  congestion: number;
  ulez: number;
  totalCosts: number;
  profit: number;
  perHour: number;
  perMile: number;
  taxSetAside: number;
  afterTax: number;
  afterTaxPerHour: number;
  grossPerHour: number;
  breakdown: { label: string; value: number }[];
}

const num = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

export function calculate(i: CalcInputs): CalcResult {
  const gross = num(i.gross);
  const commission = (gross * Math.min(num(i.commissionPct), 100)) / 100;
  const afterCommission = gross - commission;
  const congestion = Math.min(num(i.ccDays), 7) * num(i.ccRate);
  const ulez = Math.min(num(i.ulezDays), 7) * num(i.ulezRate);
  const breakdown = [
    { label: 'Commission / service fee', value: commission },
    { label: 'Rental or finance', value: num(i.rental) },
    { label: 'Insurance', value: num(i.insurance) },
    { label: 'Fuel or charging', value: num(i.energy) },
    { label: 'Congestion Charge', value: congestion },
    { label: 'ULEZ', value: ulez },
    { label: 'Parking and PCNs', value: num(i.parkingPcns) },
    { label: 'Phone and other', value: num(i.phoneOther) },
  ];
  const totalCosts = breakdown.reduce((s, b) => s + b.value, 0);
  const profit = gross - totalCosts;
  const hours = num(i.hours);
  const miles = num(i.miles);
  const taxSetAside = profit > 0 ? (profit * Math.min(num(i.taxPct), 60)) / 100 : 0;
  const afterTax = profit - taxSetAside;
  return {
    commission,
    afterCommission,
    congestion,
    ulez,
    totalCosts,
    profit,
    perHour: hours ? profit / hours : 0,
    perMile: miles ? profit / miles : 0,
    taxSetAside,
    afterTax,
    afterTaxPerHour: hours ? afterTax / hours : 0,
    grossPerHour: hours ? gross / hours : 0,
    breakdown,
  };
}

export const gbp = (n: number, dp = 0) =>
  (n < 0 ? '−£' : '£') +
  Math.abs(n).toLocaleString('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp });
