// Catálogo de produtos da Nexus Store
const produtos = [
  { id: 1, nome: "Headphone Pulse Pro", categoria: "Áudio", descricao: "Som imersivo e conforto para acompanhar seu ritmo.", preco: 289.90, imagem: "./imagens/headphone.svg" },
  { id: 2, nome: "Teclado Mecânico Nova", categoria: "Periféricos", descricao: "Precisão, resposta rápida e iluminação discreta.", preco: 349.90, imagem: "./imagens/teclado.svg" },
  { id: 3, nome: "Mouse Orbit Wireless", categoria: "Periféricos", descricao: "Liberdade sem fio com design ergonômico.", preco: 159.90, imagem: "./imagens/mouse.svg" },
  { id: 4, nome: "Smartwatch Horizon", categoria: "Wearables", descricao: "Informações e praticidade direto no seu pulso.", preco: 429.90, imagem: "./imagens/relogio.svg" },
  { id: 5, nome: "Speaker Echo Mini", categoria: "Áudio", descricao: "Som potente em um formato compacto.", preco: 219.90, imagem: "./imagens/speaker.svg" },
  { id: 6, nome: "Webcam Focus HD", categoria: "Acessórios", descricao: "Imagem nítida para reuniões e criação de conteúdo.", preco: 199.90, imagem: "./imagens/webcam.svg" }
];

const formatarMoeda = valor => valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const recuperarCarrinho = () => {
  try {
    const dados = JSON.parse(localStorage.getItem("carrinho")) || [];
    return Array.isArray(dados) ? dados : [];
  } catch (erro) {
    console.error("Não foi possível recuperar o carrinho:", erro);
    return [];
  }
};

let carrinho = recuperarCarrinho();
let temporizadorToast;

const vitrine = document.querySelector("#vitrine");
const listaCarrinho = document.querySelector("#lista-carrinho");
const valorTotal = document.querySelector("#valor-total");
const contadorCarrinho = document.querySelector("#contador-carrinho");
const resumoItens = document.querySelector("#resumo-itens");
const botaoFinalizar = document.querySelector("#btn-finalizar");
const checkout = document.querySelector("#checkout");
const carrinhoPainel = document.querySelector("#carrinho");
const campoBusca = document.querySelector("#campo-busca");
const mensagemCep = document.querySelector("#mensagem-cep");

function renderizarProdutos(lista = produtos) {
  vitrine.innerHTML = "";

  if (lista.length === 0) {
    vitrine.innerHTML = '<p class="no-results">Nenhum produto encontrado. Tente outra busca.</p>';
    return;
  }

  lista.forEach(produto => {
    const artigo = document.createElement("article");
    artigo.className = "product-card";

    const imagem = document.createElement("img");
    imagem.src = produto.imagem;
    imagem.alt = `Imagem ilustrativa de ${produto.nome}`;
    imagem.loading = "lazy";

    const areaImagem = document.createElement("div");
    areaImagem.className = "product-image";
    areaImagem.appendChild(imagem);

    const info = document.createElement("div");
    info.className = "product-info";
    info.innerHTML = `
      <span class="product-category">${produto.categoria}</span>
      <h3>${produto.nome}</h3>
      <p class="product-description">${produto.descricao}</p>
      <div class="product-bottom">
        <strong class="product-price">${formatarMoeda(produto.preco)}</strong>
        <button class="add-button" type="button" data-id="${produto.id}">+ Adicionar</button>
      </div>
    `;

    artigo.append(areaImagem, info);
    vitrine.appendChild(artigo);
  });
}

function salvarCarrinho() {
  localStorage.setItem("carrinho", JSON.stringify(carrinho));
}

function calcularTotal() {
  return carrinho.reduce((total, item) => total + item.preco * item.quantidade, 0);
}

function renderizarCarrinho() {
  listaCarrinho.innerHTML = "";
  const quantidadeTotal = carrinho.reduce((total, item) => total + item.quantidade, 0);
  contadorCarrinho.textContent = quantidadeTotal;
  resumoItens.textContent = `${quantidadeTotal} ${quantidadeTotal === 1 ? "ITEM" : "ITENS"}`;
  valorTotal.textContent = formatarMoeda(calcularTotal());
  botaoFinalizar.disabled = carrinho.length === 0;

  if (carrinho.length === 0) {
    listaCarrinho.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">＋</span>
        <strong>Seu carrinho está vazio</strong>
        <p>Adicione algum produto para começar.</p>
      </div>`;
    return;
  }

  carrinho.forEach(item => {
    const linha = document.createElement("article");
    linha.className = "cart-item";

    const imagem = document.createElement("img");
    imagem.className = "cart-thumb";
    imagem.src = item.imagem;
    imagem.alt = `Imagem de ${item.nome}`;

    const descricao = document.createElement("div");
    descricao.innerHTML = `
      <div class="cart-item-name">${item.nome}</div>
      <div class="cart-item-price">${formatarMoeda(item.preco)} cada</div>`;

    const quantidade = document.createElement("span");
    quantidade.className = "cart-quantity";
    quantidade.textContent = `Qtd: ${item.quantidade}`;

    const remover = document.createElement("button");
    remover.className = "remove-button";
    remover.type = "button";
    remover.textContent = "Remover";
    remover.setAttribute("aria-label", `Remover ${item.nome} do carrinho`);
    remover.addEventListener("click", () => removerDoCarrinho(item.id));

    linha.append(imagem, descricao, quantidade, remover);
    listaCarrinho.appendChild(linha);
  });
}

function adicionarAoCarrinho(id) {
  const produto = produtos.find(item => item.id === id);
  if (!produto) return;

  const itemExistente = carrinho.find(item => item.id === id);
  if (itemExistente) {
    itemExistente.quantidade += 1;
  } else {
    carrinho.push({ ...produto, quantidade: 1 });
  }

  salvarCarrinho();
  renderizarCarrinho();
  mostrarToast(`${produto.nome} adicionado ao carrinho.`);
}

function removerDoCarrinho(id) {
  carrinho = carrinho.filter(item => item.id !== id);
  salvarCarrinho();
  renderizarCarrinho();
  mostrarToast("Produto removido do carrinho.");
}

function mostrarToast(mensagem) {
  const toast = document.querySelector("#toast");
  toast.textContent = mensagem;
  toast.classList.add("show");
  clearTimeout(temporizadorToast);
  temporizadorToast = setTimeout(() => toast.classList.remove("show"), 2600);
}

async function buscarEndereco(cep) {
  const cepLimpo = cep.replace(/\D/g, "");
  mensagemCep.className = "form-message";
  mensagemCep.textContent = "";

  if (!/^\d{8}$/.test(cepLimpo)) {
    mensagemCep.textContent = "Digite um CEP válido com 8 números.";
    mensagemCep.classList.add("error");
    return;
  }

  const botaoBuscar = document.querySelector("#btn-buscar-cep");
  botaoBuscar.disabled = true;
  botaoBuscar.textContent = "Buscando...";

  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
    if (!resposta.ok) throw new Error("Não foi possível consultar o serviço. Tente novamente.");

    const dados = await resposta.json();
    if (dados.erro) throw new Error("CEP não encontrado. Confira os números digitados.");

    document.querySelector("#input-rua").value = dados.logradouro || "";
    document.querySelector("#input-bairro").value = dados.bairro || "";
    document.querySelector("#input-cidade").value = `${dados.localidade || ""}${dados.uf ? " - " + dados.uf : ""}`;

    mensagemCep.textContent = "Endereço encontrado! Confira os dados e informe o número.";
    mensagemCep.classList.add("success");
    document.querySelector("#input-numero").focus();
  } catch (erro) {
    mensagemCep.textContent = erro.message || "Ocorreu um erro ao buscar o CEP.";
    mensagemCep.classList.add("error");
  } finally {
    botaoBuscar.disabled = false;
    botaoBuscar.textContent = "Buscar CEP";
  }
}

function abrirCheckout() {
  if (carrinho.length === 0) return;
  document.querySelector("#checkout-total").textContent = formatarMoeda(calcularTotal());
  carrinhoPainel.classList.add("hidden");
  checkout.classList.remove("hidden");
  checkout.scrollIntoView({ behavior: "smooth", block: "center" });
}

function voltarAoCarrinho() {
  checkout.classList.add("hidden");
  carrinhoPainel.classList.remove("hidden");
  carrinhoPainel.scrollIntoView({ behavior: "smooth", block: "center" });
}

function confirmarPedido(evento) {
  evento.preventDefault();
  const formulario = evento.currentTarget;

  if (!formulario.reportValidity()) return;
  if (carrinho.length === 0) {
    voltarAoCarrinho();
    return;
  }

  const rua = document.querySelector("#input-rua").value.trim();
  const bairro = document.querySelector("#input-bairro").value.trim();
  const numero = document.querySelector("#input-numero").value.trim();
  const cidade = document.querySelector("#input-cidade").value.trim();
  const total = formatarMoeda(calcularTotal());

  if (!rua || !bairro || !numero || !cidade) {
    mostrarToast("Preencha todos os campos do endereço.");
    return;
  }

  document.querySelector("#mensagem-sucesso").textContent =
    `Sua compra no valor de ${total} será enviada para ${rua}, ${numero} — ${bairro}, ${cidade}. Esta é uma simulação acadêmica; nenhum pagamento foi realizado.`;

  document.querySelector("#pedido-sucesso").classList.remove("hidden");
  carrinho = [];
  localStorage.removeItem("carrinho");
  renderizarCarrinho();
  formulario.reset();
  mensagemCep.textContent = "";
  checkout.classList.add("hidden");
}

vitrine.addEventListener("click", evento => {
  const botao = evento.target.closest(".add-button");
  if (botao) adicionarAoCarrinho(Number(botao.dataset.id));
});

campoBusca.addEventListener("input", evento => {
  const termo = evento.target.value.trim().toLocaleLowerCase("pt-BR");
  const filtrados = produtos.filter(produto =>
    `${produto.nome} ${produto.categoria} ${produto.descricao}`.toLocaleLowerCase("pt-BR").includes(termo)
  );
  document.querySelector("#resultado-produtos").textContent =
    `${String(filtrados.length).padStart(2, "0")} PRODUTOS ENCONTRADOS`;
  renderizarProdutos(filtrados);
});

botaoFinalizar.addEventListener("click", abrirCheckout);
document.querySelector("#btn-voltar").addEventListener("click", voltarAoCarrinho);
document.querySelector("#btn-buscar-cep").addEventListener("click", () => {
  buscarEndereco(document.querySelector("#input-cep").value);
});
document.querySelector("#input-cep").addEventListener("input", evento => {
  const numeros = evento.target.value.replace(/\D/g, "").slice(0, 8);
  evento.target.value = numeros.length > 5 ? `${numeros.slice(0, 5)}-${numeros.slice(5)}` : numeros;
});
document.querySelector("#form-checkout").addEventListener("submit", confirmarPedido);
document.querySelector("#btn-continuar").addEventListener("click", () => {
  document.querySelector("#pedido-sucesso").classList.add("hidden");
  voltarAoCarrinho();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Renderização inicial: catálogo e carrinho recuperado do localStorage.
renderizarProdutos();
renderizarCarrinho();
