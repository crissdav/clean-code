// Caso 1 (antes): nombres ambiguos y números mágicos al cobrar membresías y servicios.
export function calc(l: any[], d: number, t: number) {
  var x = 0;
  for (var i = 0; i < l.length; i++) {
    x = x + l[i][1] * l[i][2];
  }
  if (t == 1) x = x - x * d;
  if (t == 2) x = x - d;
  var r = x * 1.18;
  return Math.round(r * 100) / 100;
}
