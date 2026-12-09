const modelo = document.querySelector('#modelo');
const form = document.querySelector('#form');
for (const piece of PRODUCTS) modelo.add(new Option(piece.name, piece.name));
const inicial = new URLSearchParams(location.search).get('modelo');
modelo.value = PRODUCTS.find(p => p.name === inicial)?.name || 'Alianças Laço';
function atualizar() {
  const piece = PRODUCTS.find(p => p.name === modelo.value);
  foto.src = piece.image;
  foto.alt = piece.alt;
  medidas.hidden = medidas.disabled = piece.category !== 'Alianças';
  aro1.required = aro2.required = !medidas.disabled;
}
modelo.onchange = atualizar;
atualizar();
const protocolo = crypto.randomUUID().slice(0,8).toUpperCase();
form.onsubmit = event => {
  event.preventDefault();
  const dados = new FormData(form);
  const linhas = ['HIP LUXO · Ficha ' + protocolo,'Modelo: ' + modelo.value, 'Cliente: ' + dados.get('nome').trim() + ' ' + dados.get('sobrenome').trim(),'Telefone: ' + dados.get('telefone'), 'Entrega: ' + dados.get('endereco')];
  if (!medidas.disabled) linhas.push('Circunferências: ' + aro1.value + ' cm e ' + aro2.value + ' cm');
  texto.textContent = linhas.join('\n');
  enviar.href = 'https://wa.me/5538991481280?text=' + encodeURIComponent(texto.textContent);
  form.hidden = true;
  revisao.hidden = false;
  enviar.focus();
};
editar.onclick = () => { revisao.hidden = true; form.hidden = false; modelo.focus(); };
