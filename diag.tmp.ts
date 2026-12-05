import { runSimulation } from './src/engine/simulation.ts';
const show = (id: string, inputs: any, t = 0) => {
  const r = runSimulation(id, inputs, t);
  console.log('==', id, JSON.stringify(inputs), 't=', t);
  for (const c of r.charts) {
    console.log(' chart', c.id, 'yMax', c.yMax, 'labels', c.labels.length, 'note:', c.note);
    for (const s of c.series) console.log('   ', s.id, JSON.stringify(s.values), 'sum', s.values.reduce((a,b)=>a+b,0).toFixed(2));
  }
  for (const m of r.metrics) console.log(' metric', m.label, '=', m.value, m.note ?? '');
};
show('A03', { concentration: 0.4 });
show('A03', { concentration: 2 });
show('A04', { breadthI: 0.4, breadthII: 0.4 });
show('A04', { breadthI: 2, breadthII: 2 });
show('A05', { supply: 40, populationI: 100, populationII: 90 }, 5);
show('A05', { supply: 400, populationI: 100, populationII: 90 }, 5);
