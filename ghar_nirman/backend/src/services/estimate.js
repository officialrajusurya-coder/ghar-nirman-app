// Indicative planning estimate only. Not a measured BOQ or engineering quote.
const tiers = {
  ECONOMY: { low: 1450, high: 1750 },
  STANDARD: { low: 1750, high: 2200 },
  PREMIUM: { low: 2200, high: 2900 }
};
const stages = [
  ['Foundation & excavation',0.14],['RCC structure',0.22],['Brickwork',0.10],
  ['Roofing & waterproofing',0.06],['Plaster',0.07],['Electrical',0.07],
  ['Plumbing',0.07],['Flooring & tiling',0.09],['Doors & windows',0.07],
  ['Painting & finishing',0.08],['Miscellaneous & handover',0.03]
];
function estimate(area, tier='STANDARD') {
  const t=tiers[tier] || tiers.STANDARD;
  return {
    currency:'INR', basis:'built-up area × indicative Bihar planning rate',
    builtUpAreaSqft:area, ratePerSqft:{low:t.low,high:t.high},
    total:{low:Math.round(area*t.low),high:Math.round(area*t.high)},
    stages:stages.map(([name,share])=>({name,share,low:Math.round(area*t.low*share),high:Math.round(area*t.high*share)})),
    disclaimer:'Indicative budget range only. Final cost depends on approved drawings, soil test, structural design, specifications, location, quantities, taxes and site conditions.'
  };
}
module.exports={estimate};
