// The digits in saved links follow the grid, including empty branches.
export function encodeRanks(trees, ranks) {
  return trees.map(t => t.nodes.map(n => ranks[n.id] || 0).join('').replace(/0+$/, ''))
    .join('-').replace(/-+$/, '');
}

export function decodeRanks(trees, hash) {
  const ranks = {};
  const invalid = 'В ссылке ошибка. Попроси автора ещё раз скопировать ссылку на билд.';
  if (hash && (!/^[0-9]+$/.test(hash.replaceAll('-', '')) || hash.split('-').length > trees.length)) return {error: invalid};
  const parts = hash.split('-');
  let total = 0;
  for (const [i, tree] of trees.entries()) {
    const part = parts[i] || '';
    if (part.length > tree.nodes.length) return {error: invalid};
    for (const [j, n] of tree.nodes.entries()) {
      const rank = Number(part[j] || 0);
      if (rank > n.max) return {error: 'В ссылке у таланта «' + n.n + '» указан ранг ' + rank + '. Сейчас максимум — ' + n.max + '. Проверь билд у автора.'};
      total += rank;
      ranks[n.id] = rank;
    }
  }
  if (total > 51) return {error: 'В ссылке больше 51 очка. Проверь распределение талантов у автора.'};
  for (const t of trees) {
    for (const n of t.nodes) {
      if (!ranks[n.id]) continue;
      const spent = t.nodes.reduce((sum, a) => sum + (a.r < n.r ? ranks[a.id] : 0), 0);
      if (spent < 5*n.r || t.edges.some(([a,z]) => z === n.id && ranks[a] < t.nodes.find(p => p.id === a).max)) {
        return {error: 'В билде по ссылке не выполнены условия для таланта «' + n.n + '». Проверь распределение очков у автора.'};
      }
    }
  }
  return {ranks, total};
}

export function pointsAt(order, level) {
  const ranks = {};
  for (const id of order.slice(0, level - 9)) ranks[id] = (ranks[id] || 0) + 1;
  return ranks;
}

// The editorial list can precede the release of a guide. Reuse its allocation
// unless there is a reviewed replacement link or a different leveling order.
export function calculatorBuilds({trees, builds}, choices) {
  return choices.map(({guide, title, note, level = 10, hash, order}) => {
    const source = builds.find(b => b.name === guide);
    if (!source && !hash && !order) throw new Error('Нет билда ' + guide);
    const fail = () => { throw new Error('Проверь очки в билде ' + guide); };
    if (level < 60) {
      order ??= source.steps.flatMap(([a,z,id]) => Array(z-a+1).fill(id));
      const known = new Set(trees.flatMap(t => t.nodes.map(n => n.id)));
      if (order.some(id => !known.has(id)) || order.length < level-9) fail();
      for (let i=1; i<=order.length; i++) {
        hash = encodeRanks(trees, pointsAt(order, i+9));
        if (decodeRanks(trees, hash).total !== i) fail();
      }
    } else if (!hash) {
      hash = encodeRanks(trees, Object.fromEntries(Object.entries(source.ranks).map(([id,[rank]]) => [id,rank])));
    }
    const {ranks, total} = decodeRanks(trees, hash);
    if (!ranks || !total || (!order && total !== 51)) fail();
    const split = trees.map(tree => tree.nodes.reduce((sum, n) => sum + ranks[n.id], 0));
    return {title, note, level, max: total+9, hash, order, split};
  });
}
