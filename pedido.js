const params = new URLSearchParams(location.search);
const piece = PRODUCTS.find(item => item.name === params.get('modelo')) || PRODUCTS.at(-1);
const form = document.querySelector('#form');
const photo = document.querySelector('#foto');
const list = document.querySelector('#escolhas');
const productUrl = new URL('produto.html', location.href);
productUrl.search = params.toString();
productUrl.searchParams.set('modelo', piece.name);
const edit = document.querySelector('#alterar');
edit.href = productUrl.href;
photo.src = piece.image;
photo.alt = piece.alt;
document.querySelector('#peca').textContent = piece.name;

const quantity = Number(params.get('quantidade'));
const labels = DIMENSIONS[piece.category] || [];
const measurements = labels.map((label, index) => ({
  label,
  value: Number(params.get('medida' + (index + 1)))
}));
const validDimensions = measurements.every(({value}) => value >= 0.1 && value <= (piece.category === 'Colares' ? 150 : 60));
const confirm = params.get('confirmar') === 'sim';
const configured = Number.isInteger(quantity) && quantity >= 1 && quantity <= 20 && (confirm || validDimensions);
const choices = ['Quantidade: ' + quantity];
if (labels.length) {
  if (confirm) choices.push('Medidas a confirmar com a loja');
  else measurements.forEach(({label, value}) => choices.push(label + ': ' + value.toLocaleString('pt-BR') + ' cm'));
}
if (configured) {
  choices.forEach(choice => {
    const row = document.createElement('li');
    row.textContent = choice;
    list.append(row);
  });
} else {
  form.hidden = true;
  const message = document.createElement('p');
  message.textContent = 'Escolha a quantidade e as medidas antes de preencher a ficha.';
  form.before(message);
  edit.textContent = 'Configurar a peça';
}
const protocol = Array.from(crypto.getRandomValues(new Uint8Array(4)), byte => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
const review = document.querySelector('#revisao');
const message = document.querySelector('#texto');
const send = document.querySelector('#enviar');
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!configured) return;
  const data = new FormData(form);
  const name = data.get('nome').trim() + ' ' + data.get('sobrenome').trim();
  message.textContent = [
    'HIP LUXO · Ficha ' + protocol,
    'Modelo: ' + piece.name,
    ...choices,
    'Cliente: ' + name,
    'Telefone: ' + data.get('telefone').trim(),
    'Entrega: ' + data.get('endereco').trim()
  ].join('\n');
  send.href = 'https://wa.me/5538991481280?text=' + encodeURIComponent(message.textContent);
  form.hidden = true;
  review.hidden = false;
  send.focus();
});
document.querySelector('#editar').onclick = () => {
  review.hidden = true;
  form.hidden = false;
  form.elements.nome.focus();
};
