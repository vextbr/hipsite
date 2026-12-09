const params = new URLSearchParams(location.search);
const piece = PRODUCTS.find(item => item.name === params.get('modelo')) || PRODUCTS.at(-1);
const descriptions = {
  'Brincos Origem': 'Formas orgânicas e contornos suaves em um par de brincos que ganha destaque com o cabelo preso.',
  'Colar Essência': 'Pingentes em composição, para explorar o contraste entre uma peça delicada e outras correntes.',
  'Anel Encontro': 'Um anel de linhas limpas, com presença suficiente para usar sozinho ou combinar com outros aros.',
  'Pulseira Elo': 'Uma pulseira de elos marcada pelo ritmo da corrente. Use a medida do pulso como ponto de partida para acertar o caimento.',
  'Brincos Gota': 'Um desenho em gota com volume, pensado para destacar o contorno do rosto.',
  'Pulseira Trama': 'A textura trançada dá movimento à peça e cria contraste quando combinada com pulseiras lisas.',
  'Colar Aurora': 'Uma composição delicada para usar junto ao colo ou sobrepor a colares mais longos.',
  'Alianças Laço': 'Um par de alianças de linhas clássicas. A imagem aproxima dois acabamentos, um polido e outro escovado, para ajudar na escolha.'
};
const select = id => document.getElementById(id);
select('produto').textContent = piece.name;
select('categoria').textContent = piece.category;
select('descricao').textContent = descriptions[piece.name];
select('modelo').value = piece.name;
document.title = piece.name + ' · Hip Luxo';
const image = select('imagem');
image.src = piece.image;
image.alt = piece.alt;
image.style.objectPosition = piece.position || 'center';
document.querySelectorAll('[data-zoom]').forEach(button => {
  button.querySelector('img').src = piece.image;
  button.onclick = () => {
    image.classList.toggle('ampliada', button.dataset.zoom === 'true');
    document.querySelectorAll('[data-zoom]').forEach(option => option.setAttribute('aria-pressed', String(option === button)));
  };
});


const labels = DIMENSIONS[piece.category];
if (labels) {
  const options = select('opcoes');
  options.innerHTML = '<fieldset><legend>Medidas em centímetros</legend><label class="check"><input type="checkbox" name="confirmar" value="sim"> Quero confirmar a medida com a loja</label><div class="dupla"></div><a href="index.html#medidas">Como medir o dedo</a></fieldset>';
  const group = options.querySelector('.dupla');
  for (const [index, label] of labels.entries()) {
    const field = document.createElement('label');
    field.textContent = label;
    const input = document.createElement('input');
    Object.assign(input, {type: 'number', name: 'medida' + (index + 1), min: '0.1', max: piece.category === 'Colares' ? '150' : '60', step: '0.01', required: true});
    field.append(input);
    group.append(field);
  }
  if (!['Anéis', 'Alianças'].includes(piece.category)) options.querySelector('a').remove();
  const confirm = options.querySelector('[name=confirmar]');
  function updateMeasurements() {
    group.hidden = confirm.checked;
    group.querySelectorAll('input').forEach(input => { input.disabled = confirm.checked; });
  }
  confirm.checked = params.get('confirmar') === 'sim';
  group.querySelectorAll('input').forEach(input => { input.value = params.get(input.name) || ''; });
  confirm.addEventListener('change', updateMeasurements);
  updateMeasurements();
}

document.querySelector('[name=quantidade]').value = params.get('quantidade') || '1';
