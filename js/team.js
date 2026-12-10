"use strict";

// Testarket i team.html: lager skjemaet, utskrift og nedlasting.
const subjects = ['Sol og utsikt', 'Fordeling', 'Kvittering'];
const observations = document.querySelector('#observations');
for (let number = 1; number <= 5; number += 1) {
  const row = observations.insertRow();
  const label = document.createElement('th');
  label.scope = 'row';
  label.textContent = 'P' + number;
  row.appendChild(label);
  for (const subject of subjects) {
    const cell = row.insertCell();
    const select = document.createElement('select');
    select.setAttribute('aria-label', label.textContent + ', ' + subject);
    for (const code of ['', 'U', 'H', 'S', '–']) select.add(new Option(code, code));
    cell.append(select);
    addPrintableValue(cell, select);
  }
  const cell = row.insertCell();
  const note = document.createElement('textarea');
  note.rows = 2;
  note.setAttribute('aria-label', 'Observasjon for ' + label.textContent);
  cell.append(note);
  addPrintableValue(cell, note);
}
function addPrintableValue(cell, control) {
  const value = document.createElement('span');
  value.className = 'print-value';
  value.setAttribute('aria-hidden', 'true');
  control.addEventListener('input', () => { value.textContent = control.value; });
  cell.append(value);
}
document.querySelector('#print').addEventListener('click', () => window.print());
document.querySelector('#download').addEventListener('click', () => {
  const lines = ['Kobolt · Brukertest runde 2', 'Dato: ' + (document.querySelector('#testdato').value || 'ikke fylt ut'), 'U = uten hjelp | H = med hjelp | S = stoppet eller misforsto | – = ikke observert', ''];
  for (const row of observations.rows) {
    lines.push(row.querySelector('th').textContent);
    row.querySelectorAll('select').forEach((select, index) => lines.push(subjects[index] + '  ' + (select.value || '[tomt]')));
    lines.push(row.querySelector('textarea').value, '');
  }
  const url = URL.createObjectURL(new Blob([lines.join('\n')], {type:'text/plain;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Kobolt-brukertest-runde-2.txt';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
